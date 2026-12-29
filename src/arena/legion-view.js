// The Muster Line: the drill on the Campus Martius, drawn in its own small scene on the city's
// renderer while it runs. Two legions in triplex acies are instanced (one draw call per part and
// line); the cohorts in contact are animated per man; Lucius, the men either side of him, the man
// opposite, Centurion Vettius and the optio are detailed rigs (legion-models.js, Astra's M2-W12
// pass). Rules live in legion.js. M2-W12 (Cameron's playtest): five orders that use the game's
// skills - fall in (a cutscene), the run (Athletics stamina), pila at the posts (Missile, aimed by
// tapping), the tortoise and the push, and a bout with the optio (brawl rules) - with first-time
// cards, a yellow highlight and ghost hand on the first move, and an idle hint.
import { startArena } from './arena-view.js' // quest arena: the bout with the optio in the street
import * as T from 'three'
import { animate, strikePose, throwPilumPose, shieldPose, gesturePose } from '../graphics/animation.js'
import { fighter, strike } from './brawl.js'
import { level } from '../player/xp.js'
import { deskQuery } from '../ui/desktop.js'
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
  reward,
  park,
  maxMarks,
  questName,
  legionDone,
  help,
  nextHint,
  firstTime,
  DRILL,
  marsAltar,
} from './legion.js'
import { sides, soldierGeometry, marchLegs, shieldGeometry, shieldPoses, pilumGeometry, targetGeometry, soldierRig, centurionRig, optioRig } from './legion-models.js'

const { PI, sin, cos, min, max, exp, hypot } = Math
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
// Near-men LOD: men within CLOSE metres of the camera (at most NEAR of them, nearest first) get
// the full model and scutum, others within MID metres the mid model and a lighter curved scutum.
// W8: 22, not 28. The farthest of the near men stand 12-15 m off, where the mid model reads the
// same; the six save ~3,500 triangles, which keeps the worst frame (351k at 28, a close beat)
// under the 350k budget after M2's heavier person() rigs, with some margin.
const NEAR = 22,
  CLOSE = 15,
  MID = 36
const skinC = 0xc48156,
  mailC = 0x8296a0,
  bronzeC = 0xc1843a
// The mid legionary (~200 triangles): Astra's near legs (so marchLegs keeps working on them) and
// a plain torso, arms, head and Montefortino on top, in the same proportions as the near model.
function midGeometry(key) {
  const near = soldierGeometry(key, 'near')
  const n = near.userData.legs.length
  const c = sides[key]
  const top = merge([
    [new T.CylinderGeometry(0.27, 0.31, 0.24, 6, 1, true), c.tunic, M(0, 0.74, 0)],
    [new T.CylinderGeometry(0.25, 0.27, 0.66, 6), mailC, M(0, 1.15, 0, 1, 1, 0.78)],
    [unitBox, c.tunic, M(0.33, 1.32, 0, 0.13, 0.2, 0.15)],
    [unitBox, c.tunic, M(-0.33, 1.32, 0, 0.13, 0.2, 0.15)],
    [unitBox, skinC, M(0.36, 1.0, 0.05, 0.1, 0.42, 0.11, 0.2)],
    [unitBox, skinC, M(-0.36, 1.0, 0.05, 0.1, 0.42, 0.11, 0.2)],
    [unitBox, skinC, M(0, 1.6, 0.01, 0.19, 0.22, 0.2)],
    [new T.CylinderGeometry(0.07, 0.14, 0.2, 6), bronzeC, M(0, 1.76, 0)],
    [unitBox, bronzeC, M(0, 1.66, 0, 0.3, 0.04, 0.3)],
  ])
  const out = new T.BufferGeometry()
  for (const k of ['position', 'normal', 'color']) {
    const a = near.attributes[k].array.slice(0, n),
      b = top.attributes[k].array
    const arr = new Float32Array(n + b.length)
    arr.set(a)
    arr.set(b, n)
    out.setAttribute(k, new T.BufferAttribute(arr, 3))
  }
  out.attributes.position.setUsage(T.DynamicDrawUsage)
  out.userData = { legs: near.userData.legs.slice(), knee: near.userData.knee, range: { start: 0, count: n } }
  return out
}
const lowShield = (key) => merge([[unitBox, sides[key].shield, M(0, 0, 0, 0.72, 1.18, 0.07)]])
// The mid scutum (~50 triangles): an oval dome segment, boss forward, centred on its grip like
// shieldGeometry.
function midShield(key) {
  const dome = new T.SphereGeometry(1, 5, 4, PI / 2 - 0.62, 1.24, PI / 2 - 0.72, 1.44)
  return merge([
    [dome, sides[key].shield, M(0, 0, -0.95 * 0.18, 0.66, 0.92, 0.18)], // 0.76 x 1.22 m, as the near scutum
    [unitBox, sides[key].rim, M(0, 0, 0.03, 0.13, 0.13, 0.06)],
  ])
}
const stride = 1.76 // metres per full leg cycle (animation.js, legion-models.js marchLegs)
const POST_Y = 1.13 // the painted rings on the straw man (legion-models.js targetGeometry)

export function legionStage(s, view, { save, hud, notify, sound, close, display, btn, speak, panel, travel }) {
  let built = null,
    drill = null,
    active = false,
    paused = false,
    clock = 0,
    guideFirst = false, // this order's first time: highlight the first move until he makes it
    acted = false,
    shownHint = ''
  const stats = { frames: [], started: 0, calls: [], tris: 0 }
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
      // Stone pines like the city's: a flat crown of three ragged masses, lighter on top.
      for (const [u, y, v, w, c] of [[-2.4, 0.4, 0.9, 4.1, 0x3f6a34], [2.3, 0.7, -0.8, 4.3, 0x4f7f3a], [0.1, 1.9, 0.2, 3.9, 0x6b9a44]])
        scenery.push([new T.IcosahedronGeometry(1, 0), c, M(x + u, h + y, z + v, w, 1.5, w * 0.9, 0, i + u, 0)])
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
    for (const [key, sign] of [
      ['ours', 1],
      ['theirs', -1],
    ]) {
      // Far men: every cohort except the near one's prior centuries, at half depth
      // (four ranks drawn at double spacing keep each block's footprint).
      const farGeo = soldierGeometry(key, 'far')
      // The far men's scutum: one flat board (12 triangles; the near one has 232).
      const farShield = lowShield(key)
      const farMat = material()
      const group = new T.Group()
      const lines = [[], [], []]
      cohorts.forEach((co, ci) =>
        centuries.forEach((ce) => {
          if (ci === nearCohort && ce.prior) return
          // The first line in three ranks, the second and third lines (60 m and more behind) in
          // two, spaced to keep each century's eight-rank footprint.
          const R = co.line ? 2 : 3
          for (let r = 0; r < R; r++)
            for (let f = 0; f < century.files; f++) {
              const x = origin + co.x + ce.x + (f - (century.files - 1) / 2) * FILE
              const z = sign * (co.z + ce.z + r * RANK * (8 / R))
              lines[co.line].push(M(x, 0, z, 1, 1, 1, 0, sign > 0 ? PI : 0))
            }
        }),
      )
      // One draw call for each line's bodies and one for all their shields.
      const rest = new T.Matrix4().compose(shieldPoses.rest.p, shieldPoses.rest.q, new T.Vector3(1, 1, 1))
      const all = lines.flat()
      const farShields = new T.InstancedMesh(farShield, farMat, all.length)
      all.forEach((mx, i) => farShields.setMatrixAt(i, mx.clone().multiply(rest)))
      farShields.computeBoundingSphere()
      group.add(farShields)
      for (const list of lines) {
        const m = new T.InstancedMesh(farGeo, farMat, list.length)
        list.forEach((mx, i) => m.setMatrixAt(i, mx))
        m.computeBoundingSphere()
        group.add(m)
      }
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
            sq: shieldPoses.rest.q.clone(),
            sp: shieldPoses.rest.p.clone(),
          })
        }
      }
      // Distance LOD for the near men (writeArmy picks each frame): the NEAR closest to the
      // camera get the full model and the curved scutum, the rest out to MID metres the mid
      // model, everyone else the far model; mid and far carry the flat board.
      const mat = material(),
        both = material({ side: T.DoubleSide }) // the mid scutum is a single dome surface, seen from behind too
      const lod = (geo, n, m2 = mat) => {
        const m = new T.InstancedMesh(geo, m2, n)
        m.instanceMatrix.setUsage(T.DynamicDrawUsage)
        m.frustumCulled = false
        m.count = 0
        scene.add(m)
        return m
      }
      const bodies = { near: lod(soldierGeometry(key, 'near'), NEAR), mid: lod(midGeometry(key), men.length, both), far: lod(farGeo, men.length) }
      const shields = { near: lod(shieldGeometry(key), NEAR), mid: lod(midShield(key), men.length, both), low: lod(farShield, men.length) }
      army[key] = { sign, group, men, bodies, shields }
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
    const arrows = new T.InstancedMesh(new T.BoxGeometry(0.035, 0.035, 0.95), material({ color: 0x3a2a1d, vertexColors: false }), 420)
    const pila = new T.InstancedMesh(pilumGeometry(), material(), 24)
    for (const m of [arrows, pila]) {
      m.count = 0
      m.frustumCulled = false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(m)
    }
    // The straw posts for the pila (Vegetius's palus): one instanced draw call.
    const posts = new T.InstancedMesh(targetGeometry(), material(), DRILL.pila.posts.length)
    posts.frustumCulled = false
    posts.visible = false
    scene.add(posts)
    // Detailed figures: Lucius, the men either side of him, the man opposite, the officers.
    const rigs = []
    function rig(a, man, name) {
      if (man) {
        man.rig = a
        a.man = man
      }
      a.name = name
      scene.add(a.g)
      rigs.push(a)
      return a
    }
    const find = (side, file, rank) => army[side > 0 ? 'ours' : 'theirs'].men.find((m) => m.century === 2 && m.file === file && m.rank === rank)
    const hero = rig(soldierRig('hero', 1), find(1, playerFile, 0), 'Lucius')
    const left = rig(soldierRig('clodian', 1), find(1, playerFile - 1, 0), 'Gaius')
    rig(soldierRig('clodian', 1), find(1, playerFile + 1, 0), 'Spurius')
    const foe = rig(soldierRig('milonian', -1), find(-1, playerFile, 0), 'Opposite')
    const centurion = rig(centurionRig(), null, 'Vettius')
    const optio = rig(optioRig(), null, 'Optio')
    centurion.at = { x: 0, z: 0, yaw: 0 }
    optio.at = { x: 0, z: 0, yaw: 0 }
    const player = find(1, playerFile, 0)
    const signifer = find(1, 9, 1)
    const cornicen = find(1, 0, 1)
    return {
      scene,
      camera,
      army,
      arrows,
      pila,
      posts,
      rigs,
      hero,
      left,
      foe,
      centurion,
      optio,
      player,
      signifer,
      cornicen,
      standard,
      horn,
      missiles: [],
      throwing: null,
      eye: new T.Vector3(40, 40, 80),
      look: new T.Vector3(0, 0, -20),
      rnd,
    }
  }

  // ---------- per-frame choreography ----------
  const tmpM = new T.Matrix4(),
    tmpQ = new T.Quaternion(),
    tmpP = new T.Vector3(),
    tmpV = new T.Vector3(),
    tmpS = new T.Vector3(1, 1, 1),
    yawQ = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    shieldM = new T.Matrix4()
  const tight = testudoSlots()
  const beatId = (d) => beats[min(d.beat, beats.length - 1)].id
  // Where our front rank stands (world z) and the century's centre (world x).
  const front = (d) => d.gap / 2 - d.shove
  const centreX = () => built.player.centre
  // Where a near man stands now, from the drill state.
  function place(m, d, dt) {
    const sign = m.side
    const ours = sign > 0
    let x = m.centre + (m.file - (century.files - 1) / 2) * FILE,
      z = m.rank * RANK
    // Testudo: close up on the century centre.
    let kneel = 0
    if (ours && d.testudo > 0) {
      const q = tight[m.rank * century.files + m.file]
      const u = ease(d.testudo)
      x += (m.centre + q.x - x) * u
      z += (q.z - z) * u
      if (q.kneel) kneel = u
    }
    // The player before he takes his place, and lagging in the run.
    if (m === built.player) {
      if (!d.placed) {
        x += 2.6
        z += 3.2
      }
      z += d.lag
    }
    // Close work in the push: short lunges and recoils in the front ranks.
    const isFront = m.rank === 0
    const fighting = d.gap < 2.2 && isFront && d.phase === 'live'
    if (fighting) {
      m.next -= dt
      if (m.next <= 0) {
        m.next = 0.8 + built.rnd() * 1.8
        m.lunge = 1
      }
    }
    m.lunge = max(0, m.lunge - dt * 2.4)
    m.stagger = max(0, m.stagger - dt * 1.2)
    const jab = sin(PI * (1 - m.lunge)) * (m.lunge > 0 ? 0.3 : 0)
    z -= jab - m.stagger * 1.1
    const zw = sign * (d.gap / 2 + z) - d.shove
    // Ease towards the target so steps look like steps, not jumps.
    const k = 1 - exp(-dt * (m === built.player ? 5 : 6))
    m.x += (x - m.x) * k
    m.z += (zw - m.z) * k
    // Shield pose.
    let target = shieldPoses.rest
    if (d.gap < 8 && isFront) target = d.gap < 2.2 && ours && d.shield ? shieldPoses.push : shieldPoses.front
    if (!ours && d.gap < 22) target = isFront ? shieldPoses.front : shieldPoses.rest
    if (ours && d.testudo > 0) {
      const q = tight[m.rank * century.files + m.file]
      target = shieldPoses[q.kneel ? 'kneel' : q.shield]
      if (m === built.player) target = d.shield ? shieldPoses.kneel : shieldPoses.rest
    }
    const sk = 1 - exp(-dt * 10)
    m.sp.lerp(target.p, sk)
    m.sq.slerp(target.q, sk)
    return { kneel, yaw: ours ? PI : 0 }
  }
  const order = []
  function writeArmy(a, d, phase, dt) {
    const { men, bodies, shields } = a
    marchLegs(bodies.near.geometry, phase)
    marchLegs(bodies.mid.geometry, phase)
    const cam = built.camera.position
    for (const k in bodies) bodies[k].count = 0
    for (const k in shields) shields[k].count = 0
    // Rank the shown men by distance to the camera for the LOD.
    order.length = 0
    for (let i = 0; i < men.length; i++) {
      const m = men[i]
      m.o = place(m, d, dt)
      // The man opposite steps back for the bout (the optio fights Lucius); his instance fills the gap.
      if (m.rig) m.rig.g.visible = hypot(cam.x - m.x, cam.z - m.z) < 46 && d.testudo < 0.05 && d.phase !== 'end' && !(m.rig === built.foe && beatId(d) === 'bout')
      const dist = hypot(cam.x - m.x, cam.y, cam.z - m.z)
      m.dist = dist
      if (!m.rig?.g.visible && Math.abs(cam.x - m.x) + Math.abs(cam.z - m.z) > 2.4) order.push(i)
    }
    order.sort((x, y) => men[x].dist - men[y].dist)
    for (let j = 0; j < order.length; j++) {
      const m = men[order[j]],
        o = m.o,
        dist = m.dist
      const lv = j < NEAR && dist < CLOSE ? 'near' : dist < MID ? 'mid' : 'far'
      const body = bodies[lv]
      const shield = shields[lv === 'far' ? 'low' : lv]
      yawQ.setFromAxisAngle(up, o.yaw)
      tmpP.set(m.x, 0, m.z)
      tmpS.set(1, 1 - o.kneel * 0.36, 1)
      tmpM.compose(tmpP, yawQ, tmpS)
      body.setMatrixAt(body.count++, tmpM)
      // Kneel from the soles, without scaling or burying the shield.
      tmpM.compose(tmpP, yawQ, tmpS.setScalar(1))
      shieldM.compose(m.sp, m.sq, tmpS)
      tmpM.multiply(shieldM)
      shield.setMatrixAt(shield.count++, tmpM)
    }
    for (const k in bodies) bodies[k].instanceMatrix.needsUpdate = true
    for (const k in shields) shields[k].instanceMatrix.needsUpdate = true
    // The far lines follow the front: march as one block per side.
    a.group.position.z = (a.sign * d.gap) / 2 - d.shove
  }
  // The straw posts, in front of Lucius's file, while the pila order runs.
  function postAt(p, d, out = tmpV) {
    return out.set(built.player.centre + (playerFile - (century.files - 1) / 2) * FILE + p.x, 0, front(d) - p.z)
  }
  function writePosts(d) {
    const on = beatId(d) === 'pila' && d.posts.length > 0 && d.phase !== 'end'
    built.posts.visible = on
    if (!on) return
    d.posts.forEach((p, i) => {
      postAt(p, d)
      tmpM.compose(tmpV, yawQ.setFromAxisAngle(up, 0), tmpS.set(1, 1, 1))
      built.posts.setMatrixAt(i, tmpM)
    })
    built.posts.instanceMatrix.needsUpdate = true
  }
  // Missiles: launch, arc, stick for a while, vanish.
  function launch(kind, a, b, dur, h, delay = 0, stick = 1.4) {
    built.missiles.push({ kind, a: a.clone(), b: b.clone(), t0: clock + delay, dur, h, stick })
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
    const from = new T.Vector3(),
      to = new T.Vector3()
    for (let i = 0; i < 150; i++) {
      const m = ours[Math.floor(built.rnd() * ours.length)]
      from.set(m.x + (built.rnd() - 0.5) * 30, 1.6, -d.gap / 2 - 18 - built.rnd() * 14)
      to.set(m.x + (built.rnd() - 0.5) * 0.8, 1.9, m.z)
      launch('arrow', from, to, eta, 9 + built.rnd() * 3, built.rnd() * 0.25)
    }
  }
  // Lucius throws: the rig winds up (throwPilumPose) and the pilum leaves his hand at the
  // release moment; its point lands where he aimed, offset by the throw's wobble.
  function throwPilum(e) {
    const d = drill.state
    const p = d.posts[e.post]
    built.throwing = { t0: clock, aim: postAt(p, d, new T.Vector3()).add(new T.Vector3(e.dx, POST_Y + e.dy, 0.25)), launched: false, q: e.q }
  }
  const handW = new T.Vector3(),
    local = new T.Vector3()
  function throwing() {
    const th = built.throwing
    if (!th) return
    const hero = built.hero
    const elapsed = clock - th.t0
    hero.g.updateMatrixWorld()
    local.copy(th.aim)
    hero.g.worldToLocal(local)
    const rel = throwPilumPose(hero, elapsed, local)
    if (!th.launched && elapsed >= rel.delay) {
      th.launched = true
      handW.copy(rel.hand)
      hero.g.localToWorld(handW)
      // The pilum's model is held at the grip; put its point (1.45 m ahead) on the aim.
      const dir = tmpV.subVectors(th.aim, handW).normalize()
      const end = th.aim.clone().addScaledVector(dir, th.q ? -1.25 : -0.6)
      if (!th.q) end.y = 0.15
      const range = handW.distanceTo(th.aim)
      launch('pilum', handW, end, 0.32 + range * 0.022, 0.6 + range * 0.05, 0, 60)
      sound('miss')
    }
    if (elapsed > 0.65) built.throwing = null
  }
  // The officers: Vettius walks the front of the century in the opening, then keeps his post
  // on the right of the front rank; the optio watches from the rear until the bout.
  function officers(d, t, dt) {
    const C = built.centurion,
      O = built.optio
    const b = beatId(d)
    const fz = front(d)
    const right = centreX() + (century.files / 2) * FILE + 0.9
    const leftEnd = centreX() - (century.files / 2) * FILE + 0.6
    let cx = right,
      cz = fz - 0.4,
      cyaw = PI,
      walk = false,
      gesture = 0
    if (b === 'form' && d.phase === 'live' && d.placed === false) {
      // Down the front and back again, facing the men as he passes.
      const span = right - leftEnd
      const u = (d.t * 1.25) % (2 * span)
      const going = u < span
      cx = going ? right - u : leftEnd + (u - span)
      cz = fz - 1.5
      cyaw = going ? -PI / 2 : PI / 2
      walk = true
      const px = built.player.x
      gesture = clamp(1 - Math.abs(cx - px) / 2.4)
      if (gesture > 0.5) cyaw = 0
    } else if (b === 'form' && d.phase === 'live') {
      cx = built.player.x + 1.2
      cz = fz - 1.6
      cyaw = 0
      gesture = clamp(1 - d.t * 0.2)
    } else if (b === 'bout') {
      // The umpire, across the ring from the camera.
      cx = built.player.x - 3
      cz = fz - 4.4
      cyaw = PI / 2
    } else if (b === 'pila') {
      cx = built.player.x + 2.4
      cz = fz - 2
      cyaw = PI - 0.5
    }
    if (d.order && built.gestureAt != null && clock - built.gestureAt < 1.4) gesture = max(gesture, sin((PI * (clock - built.gestureAt)) / 1.4))
    const k = 1 - exp(-dt * 3)
    const at = C.at
    at.x += (cx - at.x) * (walk ? 1 : k)
    at.z += (cz - at.z) * (walk ? 1 : k)
    at.yaw += (cyaw - at.yaw) * min(1, dt * 6)
    C.g.position.set(at.x, 0, at.z)
    C.g.rotation.y = at.yaw
    animate(C, t, dt, walk || hypot(cx - at.x, cz - at.z) > 0.3, false, false)
    if (gesture > 0) gesturePose(C, gesture)
    // The optio: behind the century, or in the ring for the bout.
    const bout = b === 'bout' && d.phase !== 'end'
    let ox = centreX() + 2.2,
      oz = fz + century.ranks * RANK + 1,
      oyaw = PI
    if (bout) {
      ox = built.player.x
      oz = fz - 5.2
      oyaw = 0
    }
    const ot = O.at
    const near = hypot(ox - ot.x, oz - ot.z)
    ot.x += (ox - ot.x) * (near > 25 ? 1 : k)
    ot.z += (oz - ot.z) * (near > 25 ? 1 : k)
    ot.yaw += (oyaw - ot.yaw) * min(1, dt * 6)
    O.g.position.set(ot.x, 0, ot.z)
    O.g.rotation.y = ot.yaw
    animate(O, t, dt, near > 0.3, false, bout)
  }
  function updateRigs(d, t, dt, phase) {
    const b = beatId(d)
    const bout = b === 'bout' && d.phase !== 'end'
    for (const a of built.rigs) {
      const m = a.man
      if (!m) continue
      if (!a.g.visible) continue
      a.g.position.set(m.x, 0, m.z)
      a.g.rotation.y = m.side > 0 ? PI : 0
      if (a === built.hero) {
        if (!d.placed) a.g.rotation.y = PI - 0.6
        if (bout) {
          // Out of the line and into the ring, facing the optio.
          a.g.position.set(built.optio.at.x, 0, built.optio.at.z + 1.6)
          a.g.rotation.y = PI
        }
      }
      const running = b === 'march' && d.march
      const guard = (bout && a === built.hero) || (d.gap < 8 && m.rank === 0 && !bout)
      // Lucius runs at his own pace in the run; the line shares one leg phase.
      animate(a, t, dt, !!d.march, false, guard, running && a === built.hero ? undefined : phase)
      if (bout && a === built.hero && d.bout?.guard > d.t) shieldPose(a, 'up', 0.35)
      if (d.gap < 2.2 && m.side > 0 && m.rank === 0 && !bout) shieldPose(a, 'push', d.shield ? 0.75 + 0.25 * sin(t * 9) : 0.3)
    }
    officers(d, t, dt)
    throwing()
  }
  // ---------- camera ----------
  const eyeT = new T.Vector3(),
    lookT = new T.Vector3()
  function direct(d, dt) {
    const P = built.player
    const portrait = innerWidth / innerHeight < 0.8
    const k = portrait ? 1.35 : 1
    const b = beatId(d)
    const ox = (x) => P.x + x * k,
      oz = (z) => P.z + z * k
    let rate = 2.6
    if (d.phase === 'end' || (b === 'form' && d.phase === 'brief')) {
      const a = clock * 0.06
      eyeT.set(P.x + 40 * sin(a) + 30, 34 * k, P.z + 55 * k)
      lookT.set(P.x, 0, P.z - d.gap / 2 - 8)
    } else if (b === 'form' && !d.placed) {
      // The cutscene: in front of the century, following Vettius down the line.
      const C = built.centurion.at
      eyeT.set(C.x - 2.5 * k, 2.4 * k, C.z - 6.5 * k)
      lookT.set(C.x + 0.8, 1.5, C.z + 2.5)
      rate = 3.2
    } else if (b === 'form') {
      eyeT.set(ox(8), 8 * k, oz(15))
      lookT.set(P.x, 1, P.z - 3)
    } else if (b === 'march') {
      eyeT.set(P.x + 11 * k, 5.5 * k, P.z + 6)
      lookT.set(P.x - 1, 1, P.z - 6)
      rate = 4
    } else if (b === 'pila') {
      eyeT.set(P.x + 0.7, 2.35 + (portrait ? 0.6 : 0), P.z + 3.6 + (portrait ? 1.4 : 0))
      lookT.set(P.x - 0.3, 1.0, P.z - 13)
    } else if (b === 'push') {
      if (d.testudo > 0.3 && d.push === 0) {
        eyeT.set(ox(17), 10 * k, oz(3))
        lookT.set(P.x - 1, 0.6, P.z + 3)
      } else {
        eyeT.set(ox(7), 4.2 * k, oz(3))
        lookT.set(P.x - 1, 1, P.z - 1.5)
      }
    } else if (b === 'bout') {
      const O = built.optio.at
      const mz = O.z + 0.8
      eyeT.set(O.x + 4.6 * k, 2.5 * k, mz + 1.4 * k)
      lookT.set(O.x, 1.15, mz)
    }
    const u = 1 - exp(-dt * rate)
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
  // The posts on screen: centre of the rings, and pixels per metre there (for aiming).
  function postScreens() {
    const d = drill?.state
    if (!d || beatId(d) !== 'pila') return []
    return d.posts.map((p, i) => {
      const w = postAt(p, d, new T.Vector3())
      const [x, y, z] = screen(w.x, POST_Y, w.z)
      const [, y2] = screen(w.x, POST_Y + 1, w.z)
      return { i, x, y, z, ppm: Math.abs(y - y2) }
    })
  }

  // ---------- overlay ----------
  const root = document.createElement('div')
  root.id = 'legion'
  root.hidden = true
  root.innerHTML =
    '<div class="lg-aim"></div>' +
    '<div class="lg-top"><div class="lg-order"><small></small><b></b><span></span></div>' +
    '<button class="lg-leave" data-lg="pause" aria-label="Pause">II</button></div>' +
    '<div class="lg-marks"></div>' +
    '<div class="lg-bars"></div>' +
    '<div class="lg-shout"></div><div class="lg-cue"></div><div class="lg-tag"></div>' +
    '<div class="lg-pops"><i></i><i></i><i></i><i></i></div>' +
    '<div class="lg-ring" hidden></div><div class="lg-hand" hidden><i></i></div><div class="lg-hint" hidden></div>' +
    '<div class="lg-actions"></div><div class="lg-card" hidden></div>'
  const style = document.createElement('style')
  style.textContent = `
body.legion > :not(#world):not(#legion):not(script):not(style){display:none!important}
#legion{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:inherit;color:#fff6e4;-webkit-user-select:none;user-select:none}
#legion button{pointer-events:auto;font:inherit;cursor:pointer;touch-action:manipulation}
#legion .lg-aim{position:absolute;inset:0;pointer-events:none;touch-action:none}
#legion .lg-aim.on{pointer-events:auto;cursor:crosshair}
#legion .lg-top{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 10px);display:flex;justify-content:center;padding:0 58px}
#legion .lg-order{background:rgba(36,22,18,.78);border:1px solid #c99a45;border-radius:12px;padding:8px 16px;text-align:center;max-width:520px;min-width:200px;transition:transform .18s}
#legion .lg-order.pop{transform:scale(1.07)}
#legion .lg-order small{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#e7c27a}
#legion .lg-order b{display:block;font-size:22px;line-height:1.15;font-family:Cinzel,serif;color:#ffe3a6}
#legion .lg-order span{display:block;font-size:15px;opacity:.95}
#legion .lg-order:empty,#legion .lg-order.blank{visibility:hidden}
#legion .lg-leave{position:absolute;right:12px;top:0;width:40px;height:40px;border-radius:20px;border:1px solid #c99a45;background:rgba(36,22,18,.78);color:#ffe3a6;font-weight:700}
#legion .lg-marks{position:absolute;left:12px;top:calc(env(safe-area-inset-top) + 14px);background:rgba(36,22,18,.7);padding:5px 10px;border-radius:10px;font-size:12px;color:#ffd27a}
#legion .lg-bars{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 96px);display:flex;flex-direction:column;align-items:flex-start;gap:5px}
#legion .lg-bar{display:flex;align-items:center;gap:6px;background:rgba(36,22,18,.72);padding:5px 10px;border-radius:10px;font-size:12px}
#legion .lg-bar span{min-width:58px}
#legion .lg-bar i{display:block;width:120px;height:9px;background:#3d2a22;border-radius:5px;overflow:hidden}
#legion .lg-bar i b{display:block;height:100%;background:#7fc46b;transition:width .15s}
#legion .lg-bar.stam i b{background:#e8c34a}
#legion .lg-bar.stam.tired i b{background:#e0703f}
#legion .lg-bar.foe i b{background:#d0553d}
#legion .lg-bar.push i b{background:#c99a45}
#legion .lg-bar em{font-style:normal;color:#ffd27a;min-width:34px}
#legion .lg-shout{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 128px);transform:translateX(-50%);max-width:86vw;background:rgba(150,32,24,.9);border-radius:10px;padding:8px 14px;font-weight:600;text-align:center;opacity:0;transition:opacity .25s}
#legion .lg-shout.on{opacity:1}
#legion .lg-cue,#legion .lg-tag{position:absolute;transform:translate(-50%,-100%);font-weight:800;padding:4px 10px;border-radius:14px;opacity:0;white-space:nowrap}
#legion .lg-cue.on{opacity:1}
#legion .lg-cue.heavy{background:#c8352a;font-size:18px;animation:lgPulse .35s infinite alternate}
#legion .lg-cue.open{background:#3f9a4f;font-size:16px}
#legion .lg-tag{background:rgba(36,22,18,.75);font-size:12px;font-weight:600;color:#ffe3a6}
#legion .lg-tag.on{opacity:1}
#legion .lg-pops i{position:absolute;transform:translate(-50%,-100%);font-style:normal;font-weight:800;font-size:20px;color:#fff;text-shadow:0 2px 0 #3d1510,0 0 6px #000;opacity:0;transition:opacity .2s}
#legion .lg-pops i.on{opacity:1}
#legion .lg-pops i.good{color:#ffe36e}
#legion .lg-pops i.bad{color:#ff8a70}
#legion .lg-actions{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 18px);display:flex;justify-content:center;gap:10px;padding:0 10px}
#legion .lg-actions button{min-width:104px;min-height:64px;border-radius:16px;border:2px solid #f0c76e;background:#7a2a1f;color:#fff6e4;font-size:18px;font-weight:700;box-shadow:0 4px 0 #3d1510;flex:0 1 150px}
#legion .lg-actions button.shield{background:#7a2a1f}
#legion .lg-actions button.stab{background:#2f6c3a}
#legion .lg-actions button.bash{background:#c0892c}
#legion .lg-actions button.held{background:#c0892c;transform:translateY(3px);box-shadow:0 1px 0 #3d1510}
#legion .lg-actions button:disabled{opacity:.4}
#legion .lg-actions .say{align-self:center;background:rgba(36,22,18,.75);border-radius:12px;padding:10px 14px;font-weight:600}
#legion .lg-actions kbd{display:block;font-size:11px;font-weight:500;opacity:.8;font-family:inherit}
#legion button.hint,#legion .lg-card button.hint{outline:3px solid #ffd84a;outline-offset:3px;box-shadow:0 0 0 7px rgba(255,216,74,.35),0 4px 0 #3d1510;animation:lgGlow .7s infinite alternate}
#legion .lg-ring{position:absolute;z-index:3;width:70px;height:70px;margin:-35px 0 0 -35px;border:4px solid #ffd84a;border-radius:50%;box-shadow:0 0 0 6px rgba(255,216,74,.3);animation:lgGlow .7s infinite alternate}
#legion .lg-ring[hidden],#legion .lg-hand[hidden],#legion .lg-hint[hidden]{display:none}
#legion .lg-hand{position:absolute;width:0;height:0;z-index:3}
#legion .lg-hand i{position:absolute;left:4px;top:4px;width:30px;height:38px;border-radius:15px 15px 12px 12px;background:rgba(255,255,255,.9);border:2px solid #3d2a22;box-shadow:0 3px 8px rgba(0,0,0,.4);animation:lgTap 1.1s infinite ease-in-out}
#legion .lg-hand i::before{content:'';position:absolute;left:8px;top:-14px;width:12px;height:22px;border-radius:6px;background:rgba(255,255,255,.95);border:2px solid #3d2a22;border-bottom:0}
#legion .lg-hint{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 172px);transform:translateX(-50%);max-width:88vw;background:#ffd84a;color:#2a1a12;border-radius:12px;padding:7px 12px;font-weight:700;font-size:14px;text-align:center;box-shadow:0 3px 0 #8a6a1a}
@keyframes lgPulse{to{transform:translate(-50%,-100%) scale(1.08)}}
@keyframes lgGlow{to{outline-color:#fff3b0;border-color:#fff3b0}}
@keyframes lgTap{0%,100%{transform:translate(0,10px) scale(1)}45%{transform:translate(0,0) scale(.88)}}
#legion .lg-card{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 16px);transform:translateX(-50%);width:min(520px,calc(100vw - 24px));max-height:76dvh;overflow:auto;background:rgba(32,22,18,.93);border:1px solid #c99a45;border-radius:16px;padding:14px 16px;pointer-events:auto;box-sizing:border-box}
#legion .lg-card h2{margin:0 0 4px;font-family:Cinzel,serif;font-size:20px;color:#ffe3a6}
#legion .lg-card h3{margin:0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#e7c27a}
#legion .lg-card p{margin:8px 0;font-size:15px;line-height:1.35}
#legion .lg-card .how{background:rgba(255,216,74,.12);border:1px solid #ffd84a;border-radius:10px;padding:6px 10px 6px 26px;margin:8px 0;font-size:14px}
#legion .lg-card .how b{display:block;margin-left:-16px;color:#ffd84a;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
#legion .lg-card .how li{margin:2px 0}
#legion .lg-card .fact{border-left:3px solid #c99a45;padding-left:10px;font-size:14px}
#legion .lg-card .fact small{display:block;opacity:.75;font-size:12px;margin-top:2px}
#legion .lg-card .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
#legion .lg-card button{flex:1;min-height:48px;border-radius:12px;border:1px solid #f0c76e;background:#3d2a22;color:#fff6e4;font-size:16px;font-weight:600}
#legion .lg-card button.primary{background:#8a2d22}
#legion .lg-card ol{margin:6px 0;padding-left:20px;font-size:14px}
#legion .lg-card .how ul{margin:2px 0;padding-left:18px}
#legion .lg-card .row:last-child{position:sticky;bottom:-14px;margin:10px -16px -14px;padding:10px 16px 14px;background:rgb(32,22,18);border-radius:0 0 16px 16px}
@media (max-width:500px){#legion .lg-card p{font-size:14px;margin:6px 0}#legion .lg-card button{font-size:15px;padding:4px 6px}}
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
  // Floating numbers over a man ("-3", "Blocked"), shown at the blow's contact moment.
  const pops = []
  function pop(who, text, cls = '', delay = 0) {
    pops.push({ who, text, cls, at: clock + delay, until: clock + delay + 0.9 })
    if (pops.length > 4) pops.shift()
  }
  function drawPops() {
    const els = root.querySelectorAll('.lg-pops i')
    els.forEach((el, i) => {
      const q = pops[i]
      const on = q && clock >= q.at && clock < q.until
      el.classList.toggle('on', !!on)
      if (!on) return
      const g = q.who.g.position
      const [x, y] = screen(g.x, 1.95 + (clock - q.at) * 0.35, g.z)
      el.className = 'on ' + q.cls
      el.textContent = q.text
      el.style.left = x + 'px'
      el.style.top = y + 'px'
    })
  }
  const key = (k) => (desk() ? '<kbd>' + k + '</kbd>' : '')
  let actionKey = ''
  function actions() {
    const d = drill.state
    const b = beatId(d)
    let html = '',
      k = ''
    if (d.phase === 'live') {
      const bt = d.bout
      if (b === 'march' || b === 'push') {
        // One button for the whole order, relabelled in place: a finger holding it must never
        // lose its element (the hold runs from the tortoise straight into the push).
        if (d.want === 'hold') html = '<button data-hold><span></span>' + key('hold Space') + '</button>'
      } else if (b === 'pila') {
        html = d.want === 'throw' ? '<div class="say">Tap a post · pilum ' + min(DRILL.pila.count, d.thrown + 1) + ' of ' + DRILL.pila.count + key('Space or 1 2 3') + '</div>' : ''
      } else if (b === 'bout' && bt) {
        if (bt.over) html = d.canSkip ? '<button data-lg="skip">Sit it out' + key('X') + '</button>' : ''
        else
          html =
            '<button data-lg="shield" class="shield">Shield' +
            key('A / ←') +
            '</button><button data-lg="stab" class="stab">Strike' +
            key('D / →') +
            '</button><button data-lg="bash" class="bash"' +
            (bt.open ? '' : ' disabled') +
            '>Bash' +
            key('W / ↑') +
            '</button>'
      } else if (d.want === 'go') html = '<button data-lg="go">' + beats[d.beat].act + key('Space') + '</button>'
      k = b + d.want + d.thrown + (bt ? [bt.over, !!bt.open, d.canSkip].join() : '')
    }
    $('.lg-aim').classList.toggle('on', d.phase === 'live' && b === 'pila' && d.want === 'throw' && !paused)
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
        hold.addEventListener('pointerdown', (e) => {
          down(e)
          try {
            hold.setPointerCapture(e.pointerId)
          } catch {} // a synthetic or already-ended pointer
        })
        hold.addEventListener('pointerup', upFn)
        hold.addEventListener('pointercancel', upFn)
        hold.addEventListener('lostpointercapture', upFn)
      }
    }
    const hold = $('[data-hold]')
    if (hold) {
      const label = b === 'march' ? (d.shield ? 'Running' : 'Run') : d.testudo > 0.3 && d.push === 0 ? (d.shield ? 'Scutum up' : 'Shield up') : d.shield ? 'Pushing' : 'Push'
      const span = hold.firstChild
      if (span.textContent !== label) span.textContent = label
      hold.classList.toggle('held', !!d.shield)
    }
  }
  function card(html) {
    const el = $('.lg-card')
    el.hidden = !html
    el.innerHTML = html || ''
    $('.lg-actions').hidden = !!html
    $('.lg-bars').style.visibility = html ? 'hidden' : ''
  }
  const fact = (id) => '<p class="fact">' + legionFacts[id][0] + '<small>' + legionFacts[id][1] + '</small></p>'
  function brief() {
    const d = drill.state
    const b = beats[d.beat]
    const isNew = !s.legion?.seen?.includes(b.id)
    const h = help[b.id]
    setOrder(null)
    card(
      '<h3>' +
        questName +
        ' · Order ' +
        (d.beat + 1) +
        ' of ' +
        beats.length +
        (b.skill ? ' · ' + b.skill : '') +
        '</h3><h2>' +
        b.name +
        '</h2>' +
        (d.beat === 0
          ? '<p>A drill on the Campus Martius: your century against the half of the levy that marches south tomorrow. Wicker shields, wooden swords, real bruises. This is a drill, not a war.</p>' +
            fact('muster')
          : '') +
        '<p><b>' +
        b.la +
        '</b> ' +
        b.en +
        '<br>' +
        b.how +
        '</p>' +
        (isNew ? '<div class="how"><b>How this works</b><ul>' + h.lines.map((l) => '<li>' + l + '</li>').join('') + '</ul></div>' : fact(b.facts[(s.legion?.runs || 0) % b.facts.length])) +
        '<div class="row"><button class="primary' +
        (isNew ? ' hint' : '') +
        '" data-lg="ready">Ready ›' +
        key('Space') +
        '</button><button data-lg="pause">Leave</button></div>',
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
    if (d.phase === 'live') drill.input('hold', false)
  }
  function result() {
    const d = drill.state
    const r = d.result
    const prize = reward(s, r)
    setOrder(null)
    save()
    hud()
    const list = beats.map((b, i) => '<li>' + b.name + ' · ' + '★'.repeat(d.marks[i] || 0) + '☆'.repeat(3 - (d.marks[i] || 0)) + '</li>').join('')
    const xp = Object.entries(prize.skills)
      .map(([k, v]) => '+' + v.toLocaleString('en-GB') + ' ' + k)
      .join(' · ')
    const mars = prize.unlocked || (s.unlocks?.includes('vow-mars') && !s.vows?.known?.includes('mars'))
    card(
      '<h3>' +
        questName +
        '</h3><h2>' +
        (r.win ? 'Satis! The line held.' : 'The line broke.') +
        '</h2><p>' +
        (r.win
          ? 'The umpire calls it for your century. Decimus is grinning under a bruise, and even the optio nods.'
          : 'Centurion Vettius sends you back to the start line to try again.') +
        '</p><p>Marks ' +
        r.total +
        ' / ' +
        maxMarks +
        '</p><ol>' +
        list +
        '</ol><p>' +
        xp +
        (prize.gold ? ' · +' + prize.gold + ' denarii' : '') +
        (prize.dignitas ? ' · +' + prize.dignitas + ' Dignitas' : '') +
        (prize.item ? ' · <b>Drill phalerae</b> (Equipment, cape slot)' : '') +
        '</p>' +
        (mars ? '<p><b>Vettius:</b> “Now go to the altar of Mars, over by the Saepta, and make your vow like a soldier.” The <b>Vow to Mars</b> can be learned at the Ara Martis.</p>' : '') +
        (prize.item ? fact('phalerae') : '') +
        '<div class="row">' +
        (mars && travel ? '<button class="primary" data-lg="ara">Show me the Ara Martis</button>' : '') +
        '<button' +
        (mars && travel ? '' : ' class="primary"') +
        ' data-lg="home">Return to Rome</button><button data-lg="again">Drill again</button></div>',
    )
    sound(r.win ? 'level' : [220, 196, 165], 0.4)
  }
  function bar(cls, label, u, text = '') {
    return '<div class="lg-bar ' + cls + '"><span>' + label + '</span><i><b style="width:' + Math.round(clamp(u) * 100) + '%"></b></i><em>' + text + '</em></div>'
  }
  let barsKey = ''
  function hudUpdate() {
    const d = drill.state
    const b = beatId(d)
    $('.lg-marks').textContent = '★ ' + d.marks.reduce((a, x) => a + x, 0) + ' / ' + maxMarks
    let html = ''
    if (d.phase === 'live') {
      const st = d.stamina
      if (b === 'march' || (b === 'push' && d.push + (d.testudo < 0.3 ? 1 : 0) > 0)) html += bar('stam' + (st.tired ? ' tired' : ''), 'Stamina', st.value / st.max, st.tired ? 'tired' : '')
      if (b === 'march') html += bar('push', 'Your place', 1 - clamp(d.lag / 12), d.lag > 1 ? Math.round(d.lag) + ' m back' : 'in step')
      if (b === 'push' && (d.push > 0 || d.testudo < 0.3)) html += bar('push', 'Their line', d.push, Math.round(d.push * 100) + '%')
      if (b === 'bout' && d.bout) html += bar('', 'Lucius', d.bout.hp / d.bout.max, d.bout.hp + '') + bar('foe', 'Optio', d.bout.foeHp / d.bout.foeMax, d.bout.foeHp + '')
    }
    if (html !== barsKey) {
      barsKey = html
      $('.lg-bars').innerHTML = html
    }
    // The optio's telegraph over his head.
    const cue = $('.lg-cue')
    const bt = d.bout
    if (d.phase === 'live' && bt && !bt.over && (bt.heavy || bt.open)) {
      const g = built.optio.g.position
      const [x, y] = screen(g.x, 2.4, g.z)
      cue.className = 'lg-cue on ' + (bt.heavy ? 'heavy' : 'open')
      cue.textContent = bt.heavy ? '! Big swing' : 'Open'
      cue.style.left = clamp(x, 70, innerWidth - 70) + 'px'
      cue.style.top = clamp(y, 160, innerHeight - 160) + 'px'
    } else cue.className = 'lg-cue'
    // Name the player so he can find himself in eighty men.
    const tag = $('.lg-tag')
    const p = built.player
    const [x, y, z] = screen(p.x, 2.3, p.z)
    const showTag = d.phase === 'live' && ['form', 'march', 'push'].includes(b) && d.placed !== false && z < 1 && !(b === 'form' && !d.placed)
    tag.className = 'lg-tag' + (showTag ? ' on' : '')
    if (showTag) {
      tag.textContent = 'Lucius'
      tag.style.left = x + 'px'
      tag.style.top = y + 'px'
    }
    drawPops()
    guide(d)
  }
  // The guidance layer: a yellow highlight (and a ghost hand) on the next move the first time
  // each order is played, until the player makes his first move; afterwards only when he has been
  // idle for 15 s or made two wrong moves in a row. The bout's Shield always glows on a big swing.
  function guide(d) {
    const h = nextHint(d)
    const live = d.phase === 'live' && !paused
    const stuck = d.idle > 15 || d.wrong >= 2
    const show = live && h.target && ((guideFirst && !acted) || stuck || h.target === 'shield' || h.target === 'skip')
    const words = live && h.text && ((guideFirst && !acted) || stuck)
    const tgt = show ? h.target : ''
    const key = tgt + '|' + (words ? h.text : '')
    root.querySelectorAll('.lg-actions .hint').forEach((el) => !el.matches(sel(tgt)) && el.classList.remove('hint'))
    const ring = $('.lg-ring'),
      hand = $('.lg-hand')
    let at = null
    if (tgt.startsWith('post:')) {
      const q = postScreens()[+tgt.slice(5)]
      if (q && q.z < 1) at = [q.x, q.y]
      ring.hidden = !at
      if (at) {
        ring.style.left = at[0] + 'px'
        ring.style.top = at[1] + 'px'
        const r = max(46, q.ppm * 1.3)
        ring.style.width = ring.style.height = r + 'px'
        ring.style.margin = -r / 2 + 'px 0 0 ' + -r / 2 + 'px'
      }
    } else {
      ring.hidden = true
      const el = tgt && $(sel(tgt))
      if (el) {
        el.classList.add('hint')
        const r = el.getBoundingClientRect()
        at = [r.left + r.width * 0.62, r.top + r.height * 0.55]
      }
    }
    const handOn = !!at && ((guideFirst && !acted) || stuck) && tgt !== 'ready'
    hand.hidden = !handOn
    if (handOn) {
      hand.style.left = at[0] + 'px'
      hand.style.top = at[1] + 'px'
    }
    const hint = $('.lg-hint')
    hint.hidden = !words
    if (words && key !== shownHint) hint.textContent = h.text
    shownHint = key
  }
  const sel = (t) => (t === 'hold' ? '[data-hold]' : t ? '[data-lg="' + t + '"]' : '#none')

  // ---------- events from the drill ----------
  const log = []
  function play(events) {
    const d = drill.state
    for (const e of events) {
      log.push([Math.round(clock * 100) / 100, d.beat, e.type, e.la || e.text || e.kind || e.marks || ''])
      if (log.length > 200) log.shift()
    }
    const H = built.hero,
      O = built.optio
    for (const e of events) {
      if (e.type === 'order') {
        setOrder(e)
        built.gestureAt = clock
        sound(e.who === 'Optio' ? [392, 330] : [262, 330], 0.2)
      } else if (e.type === 'shout') shoutOut(e.text)
      else if (e.type === 'cornu') sound([147, 196, 220, 196], 0.55)
      else if (e.type === 'volley') {
        volley(e.eta)
        sound('miss')
      } else if (e.type === 'impact') sound(e.blocked ? [180, 150] : 'hit', 0.12)
      else if (e.type === 'throw') {
        throwPilum(e)
        const w = postAt(d.posts[e.post], d, new T.Vector3())
        pop({ g: { position: w } }, ['Wide', 'Hit', 'Dead centre'][e.q], e.q ? 'good' : 'bad', 0.7)
        if (e.q) setTimeout(() => sound(e.q === 2 ? 'hit' : [240, 200], 0.15), 700)
      } else if (e.type === 'tired') sound([196, 165], 0.2)
      else if (e.type === 'broke') {
        sound('level', 0.3)
        shoutOut('Their line gives way!')
      } else if (e.type === 'stab') {
        if ((H.count || 0) % 3 === 2) H.count++ // a sword blow, not the boss
        const ms = strikePose(H, O, e.damage, false)
        pop(O, e.hit ? '-' + e.damage : 'Miss', e.hit ? 'good' : '', ms / 1000)
        setTimeout(() => sound(e.hit ? 'hit' : [300], 0.1), ms)
      } else if (e.type === 'bash') {
        H.count = 2 // the third blow of a sequence is the shield boss
        const ms = strikePose(H, O, e.damage, false)
        pop(O, '-' + e.damage + ' Bash', 'good', ms / 1000)
        setTimeout(() => sound('hit', 0.15), ms)
      } else if (e.type === 'block') {
        O.count = 0
        const ms = strikePose(O, H, 0, false)
        pop(H, 'Blocked', 'good', ms / 1000)
        setTimeout(() => sound([200, 160], 0.12), ms)
      } else if (e.type === 'hurt' && e.who === 'you' && d.bout) {
        O.count = e.heavy ? 1 : 0
        const ms = strikePose(O, H, e.damage, false)
        pop(H, e.damage ? '-' + e.damage : e.guarded ? 'Blocked' : 'Miss', e.damage ? 'bad' : 'good', ms / 1000)
        if (e.damage) setTimeout(() => (sound('hit'), navigator.vibrate?.(30)), ms)
      } else if (e.type === 'hurt') {
        sound('hit')
        navigator.vibrate?.(30)
      } else if (e.type === 'cue') sound([440, 330], 0.15)
      else if (e.type === 'yield') sound('level', 0.3)
      else if (e.type === 'down') {
        sound([220, 165], 0.3)
        navigator.vibrate?.([20, 40, 20])
      } else if (e.type === 'mark') {
        sound(e.marks >= 2 ? [523, 659, 784].slice(0, e.marks) : [330], 0.2)
        shoutOut(beats[e.beat].name + ' · ' + '★'.repeat(e.marks) + '☆'.repeat(3 - e.marks))
      } else if (e.type === 'end') {
        result()
      }
    }
    if (events.some((e) => e.type === 'mark')) {
      // Checkpoint after every finished order.
      park(s, drill.checkpoint())
      save()
    }
  }
  function input(action, arg = true) {
    if (!drill || paused) return
    if (arg !== false && drill.state.phase === 'live') acted = true
    play(drill.input(action, arg))
    actions()
  }
  // Aiming at the posts: a tap picks the nearest post on screen (generously) and the offset of
  // the tap from its rings, in metres, is where Lucius aims.
  $('.lg-aim').addEventListener('pointerdown', (e) => {
    const d = drill?.state
    if (!d || paused || d.phase !== 'live' || d.want !== 'throw') return
    e.preventDefault()
    let best = null
    for (const q of postScreens()) {
      if (q.z >= 1) continue
      const dist = hypot(e.clientX - q.x, (e.clientY - q.y) * 0.6)
      if (dist < max(80, q.ppm * 1.6) && (!best || dist < best.dist)) best = { ...q, dist }
    }
    if (!best) {
      d.wrong++
      return shoutOut('Tap one of the straw posts.')
    }
    input('throw', { post: best.i, dx: (e.clientX - best.x) / best.ppm, dy: -(e.clientY - best.y) / best.ppm })
  })

  // ---------- life cycle ----------
  function start(point) {
    if (!built) built = build()
    close()
    const f = fighter(s)
    drill = createDrill({
      beat: point?.beat || 0,
      marks: point?.marks || [],
      strike,
      hero: { accuracy: f.accuracy, defence: f.defence, hit: f.hit, max: f.max },
      levels: { Athletics: level(s.xp.Athletics || 0), Missile: level(s.xp.Missile || 0), Brawling: level(s.xp.Brawling || 0) },
    })
    built.missiles.length = 0
    built.throwing = null
    for (const a of Object.values(built.army))
      for (const m of a.men) {
        m.x = m.centre + (m.file - (century.files - 1) / 2) * FILE
        m.z = m.side * (drill.state.gap / 2 + m.rank * RANK)
        m.lunge = m.stagger = 0
      }
    built.centurion.at.x = built.player.x + 6
    built.centurion.at.z = drill.state.gap / 2 - 1.5
    built.optio.at.x = built.player.x + 2
    built.optio.at.z = drill.state.gap / 2 + 15
    paused = false
    active = true
    actionKey = ''
    clock = 0
    stats.frames.length = 0
    stats.calls.length = 0
    stats.tris = 0
    stats.started = performance.now()
    document.body.classList.add('legion')
    root.hidden = false
    $('.lg-shout').classList.remove('on')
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
      const id = beats[drill.state.beat].id
      guideFirst = firstTime(s, id)
      acted = false
      save()
      card('')
      built.missiles.length = 0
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
    else if (a === 'ara') {
      exit()
      travel?.({ x: marsAltar.x, z: marsAltar.z, name: 'Ara Martis', mark: true })
    } else input(a)
  })
  // Keyboard on desktop: Space/Enter the main action (hold to run, shield and push), 1-3 throw
  // at a post, A/← shield, D/→ strike, W/↑ bash, X sit out, Escape pause.
  const keyMap = { ' ': 'go', enter: 'go', a: 'shield', arrowleft: 'shield', d: 'stab', arrowright: 'stab', w: 'bash', arrowup: 'bash', x: 'skip' }
  function onKey(e, down) {
    if (!active) return
    const k = e.key.toLowerCase()
    if (k === 'escape' && down) {
      e.preventDefault()
      return paused ? root.querySelector('[data-lg="resume"]')?.click() : pauseCard()
    }
    if (paused) return
    const d = drill.state
    if (d.phase === 'brief' && down && (k === ' ' || k === 'enter')) {
      e.preventDefault()
      return root.querySelector('[data-lg="ready"]')?.click()
    }
    if (d.phase === 'end' && down && (k === ' ' || k === 'enter')) {
      e.preventDefault()
      return root.querySelector('[data-lg="home"]')?.click()
    }
    const b = beatId(d)
    if (b === 'pila' && down && !e.repeat && /^[123]$/.test(k)) {
      e.preventDefault()
      return input('throw', { post: +k - 1, dx: 0, dy: 0 })
    }
    const a = keyMap[k]
    if (!a) return
    e.preventDefault()
    if ((b === 'march' || b === 'push') && a === 'go') return input('hold', down)
    if (!down || e.repeat) return
    input(a)
  }
  addEventListener('keydown', (e) => onKey(e, true))
  addEventListener('keyup', (e) => onKey(e, false))

  // 20 Dec (Cameron: quest fights on the real combat system): the bout with the optio is fought in the street
  // by the drill ground (arena.js 'optio': Guard his big swings, step out of the shield bash), not with buttons.
  // The drill waits; a win (or a loss) goes back into it as the bout's result. Later leaves the drill, saved.
  let handoff = false
  function boutInWorld(d) {
    handoff = true
    active = false
    root.hidden = true
    document.body.classList.remove('legion')
    startArena('optio', {
      kicker: questName,
      title: 'Bout with the optio',
      start: 'Wooden swords, and the century in a ring. Step out of the red, then hit him off balance.',
      win: [['Optio', 'Satis! Vicisti. Enough, you have won.']],
      lose: [['Optio', 'Up again, Lucius. Watch his shoulder.']],
      onEnd(status, extra) {
        handoff = false
        if (!drill) return
        active = true
        root.hidden = false
        document.body.classList.add('legion')
        const b = drill.state.bout
        if (status === 'won' && b) {
          b.foeHp = 0
          b.hp = Math.max(1, Math.round(b.max * ((extra?.hp ?? 1) / (extra?.max ?? 1))))
        } else leave()
      },
    })
  }
  function frame(t, dt) {
    if (!built || !drill) return
    {
      const d0 = drill.state
      if (!handoff && !paused && beats[d0.beat]?.id === 'bout' && d0.bout && !d0.bout.over && d0.bout.foeHp > 0 && d0.bout.hp > 0 && d0.phase === 'live') return boutInWorld(d0)
    }
    if (!paused) {
      clock += dt
      play(drill.update(dt))
    }
    const d = drill.state
    if (d.phase === 'brief' && !$('.lg-card').innerHTML.includes('data-lg="ready"') && !paused) brief()
    shoutTimer -= dt
    if (shoutTimer <= 0) $('.lg-shout').classList.remove('on')
    const step = paused ? 0 : dt
    // Each side has run (160 - gap) / 2 metres; one leg cycle per 1.76 m.
    const phase = d.march ? (((160 - d.gap) / 2) * 2 * PI) / stride : undefined
    writeArmy(built.army.ours, d, phase, step)
    writeArmy(built.army.theirs, d, phase, step)
    writePosts(d)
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
    stats.calls.push(view.renderer.info.render.calls)
    stats.tris = max(stats.tris, view.renderer.info.render.triangles)
    if (stats.frames.length > 900) stats.frames.shift(), stats.calls.shift()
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
            'The half that drills tonight. A run, the posts, the tortoise, and a bout with the optio if you are still standing. Fall in. You’re in my file.',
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
      start(null)
    } else if (k === 'offer') offer()
    else return false
    return true
  }
  // Read-only test hook: the drill state, frame timings, draw calls and where the posts are.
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
    posts: () => postScreens(),
    hint: () => (drill ? nextHint(drill.state) : null),
    fps() {
      const f = stats.frames.slice(30).filter((x) => x > 0)
      if (!f.length) return null
      const sorted = f.slice().sort((a, b) => a - b)
      const mean = f.reduce((a, b) => a + b, 0) / f.length
      const calls = stats.calls.slice(30)
      return {
        fps: Math.round(10 / mean) / 10,
        median: Math.round(sorted[Math.floor(sorted.length / 2)] * 1000),
        p95: Math.round(sorted[Math.floor(sorted.length * 0.95)] * 1000),
        frames: f.length,
        maxCalls: calls.length ? Math.max(...calls) : null,
        maxTriangles: stats.tris, // the worst frame since the drill started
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
