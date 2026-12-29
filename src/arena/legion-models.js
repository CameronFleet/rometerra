// The drill ground is flat. All distances are in metres in the man's +Z frame.
import * as T from 'three'
import { person } from '../../art.js'
import { animate } from '../graphics/animation.js'

const { PI, cos, sin } = Math
const bronze = 0xc1843a, gold = 0xf4b955, skin = 0xc48156, leather = 0x693529
const iron = 0x505b64, steel = 0xb7cbd1, wood = 0x91502e
export const sides = {
  ours: { tunic: 0xb62522, shield: 0xb3312b, rim: 0xeab34e, crest: 0x971e21 },
  theirs: { tunic: 0xe1cda6, shield: 0x2d608c, rim: 0xe4d8b7, crest: 0x283957 },
}
export const drillKit = { head: 'montefortino', armour: 'mail', shield: 'scutum', weapon: 'gladius', feet: 'boots' }

function colours(side) {
  return typeof side === 'object' ? side : side < 0 || side === 'theirs' ? sides.theirs : sides.ours
}

function pose(x, y, z, pitch = 0, yaw = 0) {
  return {
    p: new T.Vector3(x, y, z),
    q: new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ')),
  }
}

export const shieldPoses = {
  rest: pose(0.39, 0.93, 0.28, 0.06, 0.94),
  front: pose(0.09, 1.03, 0.42),
  kneel: pose(0.04, 0.66, 0.43, -0.08),
  up: pose(0.08, 1.975, 0.08, -PI / 2),
  left: pose(0.43, 1, 0, 0, PI / 2),
  right: pose(-0.43, 1, 0, 0, -PI / 2),
  push: pose(0.02, 1.2, 0.82),
}

// Build open bands between successive profiles. Only the exposed ends need caps.
const cube = new T.BoxGeometry().toNonIndexed()
const gem = new T.IcosahedronGeometry()
class Batch {
  pos = []
  col = []
  tint = new T.Color()

  face(c, a, b, d, e) {
    const { r, g, b: blue } = this.tint.setHex(c)
    this.pos.push(...a, ...b, ...d)
    this.col.push(r, g, blue, r, g, blue, r, g, blue)
    if (e) this.face(c, a, d, e)
  }

  // [height, radius X, radius Z, colour of band below, centre X, centre Z]
  bands(n, rows, top = false, bottom = false) {
    let prev
    for (const [y, w, d, c, x = 0, z = 0] of rows) {
      const ring = []
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * 2 * PI / n
        ring.push([x + w * sin(a), y, z + d * cos(a)])
      }
      if (prev) {
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n
          this.face(c, prev[i], prev[j], ring[j], ring[i])
        }
      } else if (bottom) {
        for (let i = 2; i < n; i++) this.face(bottom, ring[0], ring[i], ring[i - 1])
      }
      prev = ring
    }
    if (top) for (let i = 2; i < n; i++) this.face(top, prev[0], prev[i - 1], prev[i])
  }

  add(geo, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0, c) {
    const { position, color } = geo.attributes
    const q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    const v = new T.Vector3()
    if (!color) this.tint.setHex(c)
    for (let i = 0; i < position.count; i++) {
      v.set(position.getX(i) * w, position.getY(i) * h, position.getZ(i) * d).applyQuaternion(q)
      this.pos.push(x + v.x, y + v.y, z + v.z)
      if (color) this.tint.fromBufferAttribute(color, i)
      this.col.push(this.tint.r, this.tint.g, this.tint.b)
    }
  }

  box(c, x, y, z, w, h, d, rx, ry, rz) {
    this.add(cube, x, y, z, w, h, d, rx, ry, rz, c)
  }

  bead(c, x, y, z, w, h, d) {
    this.add(gem, x, y, z, w, h, d, 0, 0, 0, c)
  }

  finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    g.computeVertexNormals()
    return g
  }
}

export function shieldGeometry(side) {
  const c = colours(side)
  const b = new Batch()
  // Vertical strips follow the cylindrical bow on both faces. Inset the
  // paint from the rolled edge, including at the two narrow ends.
  const point = (i, s, inset, back) => {
    const a = i * PI / 12
    const x = (0.38 - inset) * sin(a)
    return [x, s * (0.61 - inset) * cos(a), (back ? 0.077 : 0.112) - 0.94 * x * x]
  }
  for (let i = -6; i < 6; i++) {
    const a = point(i, -1, 0.026), d = point(i, 1, 0.026)
    const e = point(i + 1, -1, 0.026), f = point(i + 1, 1, 0.026)
    const paint = i % 2 ? c.shield : new T.Color(c.shield).multiplyScalar(0.82).getHex()
    if (i > -6) b.face(paint, a, e, d)
    if (i < 5) b.face(paint, d, e, f)
    const l = point(i, -1, 0, true), r = point(i + 1, -1, 0, true)
    const u = point(i, 1, 0, true), v = point(i + 1, 1, 0, true)
    if (i > -6) b.face(leather, l, u, r)
    if (i < 5) b.face(leather, u, v, r)
    for (const s of [-1, 1]) {
      const j = s > 0 ? i : i + 1, k = j + s
      const m = point(j, s, 0), n = point(k, s, 0)
      b.face(c.rim, point(j, s, 0.026), point(k, s, 0.026), n, m)
      b.face(c.rim, m, n, point(k, s, 0, true), point(j, s, 0, true))
    }
  }
  b.box(wood, 0, 0, 0, 0.31, 0.042, 0.036)
  for (const s of [-1, 1]) {
    b.box(wood, s * 0.14, 0, 0.036, 0.034, 0.046, 0.082)
    // Painted flashes on either side of the spina.
    for (const t of [-1, 1]) {
      const flash = (x, y) => [x * s, y * t, 0.121 - 0.94 * x * x]
      const a = flash(0.06, 0.14), d = flash(0.255, 0.38)
      const e = flash(0.148, 0.31)
      if (s === t) b.face(c.rim, a, d, e)
      else b.face(c.rim, a, e, d)
    }
  }
  b.box(c.rim, 0, 0, 0.124, 0.047, 1.18, 0.032)
  b.bead(c.rim, 0, 0, 0.124, 0.179, 0.174, 0.069)
  b.bead(iron, 0, 0, 0.165, 0.14, 0.135, 0.125)
  return b.finish()
}

export function pilumGeometry() {
  const b = new Batch()
  b.bands(6, [
    [-0.85, 0.012, 0.012], [-0.77, 0.026, 0.026, iron], [0.36, 0.026, 0.026, wood],
    [0.43, 0.052, 0.052, leather], [0.56, 0.052, 0.052, leather],
    [0.57, 0.067, 0.067, iron], [0.64, 0.067, 0.067, iron], [0.664, 0.067, 0.067, gold],
    [0.67, 0.015, 0.015, iron], [1.39, 0.015, 0.015, steel],
  ], iron, iron)
  b.box(gold, 0, 0.49, 0, 0.122, 0.024, 0.024)
  b.add(new T.ConeGeometry(0.052, 0.145, 4).toNonIndexed(), 0, 1.45, 0, 1, 1, 1, 0, 0, 0, iron)
  return b.finish().rotateX(PI / 2)
}

export function targetGeometry() {
  const b = new Batch()
  for (const s of [-1, 1]) b.box(wood, 0, 0.055, 0, 0.95, 0.11, 0.13, 0, s * PI / 4)
  b.bands(7, [[0, 0.1, 0.1], [1.64, 0.081, 0.081, wood]], wood)
  b.box(wood, 0, 1.34, 0, 1.14, 0.095, 0.1)
  for (const [lo, hi, w] of [[0.77, 1.48, 0.275], [1.5, 1.82, 0.17]]) {
    const rows = [[lo, w * 0.83, w * 0.64]]
    for (const y of [lo + 0.066, hi - 0.1]) {
      rows.push([y, w, w * 0.82, 0xd9a953], [y + 0.033, w, w * 0.82, leather])
    }
    rows.push([hi, w * 0.86, w * 0.64, 0xe2bd6e])
    b.bands(10, rows, 0xecce89, 0xc29149)
  }
  for (const [r, c] of [[0.18, sides.ours.tunic], [0.119, 0xffe4ac], [0.062, sides.ours.tunic]]) {
    b.add(new T.CylinderGeometry(r, r, 0.028, 12).toNonIndexed(), 0, 1.13, 0.251 - r * 0.17, 1, 1, 1, PI / 2, 0, 0, c)
  }
  return b.finish()
}

function farMan(c) {
  const b = new Batch()
  for (const s of [-1, 1]) {
    const x = s * 0.12
    b.bands(3, [[0, 0.09, 0.119, skin, x], [0.72, 0.115, 0.124, skin, x]])
    const tip = [0.408 * s, 0.816, 0.14]
    const l = [s * 0.314 - 0.13, 1.41, 0], r = [s * 0.314 + 0.13, 1.41, 0]
    const top = [s * 0.32, 1.43, 0.128]
    b.face(c.tunic, tip, top, l)
    b.face(c.tunic, tip, r, top)
    b.face(skin, tip, l, r)
    b.face(0x91a5ac, top, r, l)
  }
  b.bands(4, [[0.63, 0.405, 0.279], [0.84, 0.365, 0.24, c.tunic], [1.48, 0.413, 0.26, 0x8296a0]], 0x91a5ac)
  b.bands(4, [[1.46, 0.171, 0.18], [1.684, 0.2, 0.22, skin], [1.84, 0.086, 0.09, bronze]], gold)
  return b.finish()
}

function torso(c, officer, simple) {
  const b = new Batch()
  const rows = [[0.63, 0.307, 0.237], [0.805, 0.285, 0.217, c.tunic],
    [0.83, 0.285, 0.217, 0x405461], [0.982, 0.247, 0.184, 0x788890],
    [1.055, 0.251, 0.19, leather]]
  for (let i = 1; i <= 7; i += simple ? 3 : 1) {
    rows.push([1.055 + i * 0.05, 0.25 + i * 0.008, 0.19 + i * 0.004, i % 2 ? 0x7e929e : 0x637d8c])
  }
  rows.push([1.457, 0.324, 0.225, 0x91b1bf], [1.502, 0.152, 0.128, 0x91b1bf])
  b.bands(simple ? 6 : 8, rows, c.tunic, c.tunic)
  b.bands(6, [[1.48, 0.099, 0.095], [1.62, 0.098, 0.1, skin]])
  if (!simple) for (const s of [-1, 1]) {
    b.box(0x91b1bf, 0.143 * s, 1.386, 0.173, 0.132, 0.16, 0.058, 0, s * 0.26, s * 0.11)
    b.box(0x91b1bf, 0.143 * s, 1.386, -0.173, 0.132, 0.16, 0.058, 0, -s * 0.26)
    if (officer) for (const y of [1.19, 1.35]) b.bead(gold, s * 0.114, y, 0.206, 0.061, 0.061, 0.033)
  }
  b.box(gold, 0, 1.333, 0.204, 0.148, 0.037, 0.029)
  b.box(gold, 0, 1.018, 0.18, 0.105, 0.062, 0.027)
  return b.finish()
}

// The scabbard mouth and guard meet at z = 0.105 in the weapon frame.
function sword(sheathed) {
  const b = new Batch()
  b.bead(gold, 0, -0.118, 0, 0.055, 0.052, 0.055)
  b.box(wood, 0, 0, 0, 0.047, 0.21, 0.047)
  b.box(gold, 0, 0.091, 0, 0.15, 0.046, 0.062)
  if (!sheathed) {
    // A diamond section gives the long point a bright cutting edge on either side.
    b.bands(4, [[0.106, 0.058, 0.015], [0.36, 0.046, 0.012, steel],
      [0.56, 0.054, 0.013, steel], [0.72, 0.001, 0.001, steel]], steel)
    b.box(0xf8f6de, 0, 0.341, 0, 0.011, 0.45, 0.024)
  }
  return b.finish().rotateX(PI / 2)
}

function staff(centurion) {
  const b = new Batch()
  if (centurion) {
    b.bands(6, [[-0.13, 0.032, 0.032], [0.13, 0.026, 0.026, wood],
      [0.32, 0.026, 0.027, 0x804122, -0.024], [0.5, 0.024, 0.024, wood, 0.021],
      [0.7, 0.019, 0.02, 0x804122], [0.85, 0.015, 0.015, wood, 0.041]], wood, wood)
    b.bead(wood, 0, -0.128, 0, 0.057, 0.062, 0.057)
    b.bead(wood, -0.03, 0.33, 0, 0.04, 0.042, 0.039)
    b.bead(wood, 0.038, 0.503, 0, 0.033, 0.037, 0.035)
  } else {
    b.bands(7, [[-0.89, 0.026, 0.026], [-0.8, 0.032, 0.032, iron],
      [1, 0.032, 0.032, wood], [1.09, 0.044, 0.044, gold]], bronze, iron)
    b.bead(bronze, 0, 1.139, 0, 0.101, 0.112, 0.101)
    b.bead(gold, 0, 1.16, 0, 0.103, 0.033, 0.103)
  }
  return b.finish().rotateX(PI / 2)
}

function helmet(head, c, role, simple) {
  const b = new Batch()
  if (simple) {
    b.bands(8, [[-0.028, 0.103, 0.106], [0.16, 0.135, 0.127, skin],
      [0.165, 0.162, 0.17, gold], [0.25, 0.132, 0.135, bronze],
      [0.288, 0.032, 0.038, bronze], [0.328, 0.032, 0.038, gold]], gold)
    b.box(bronze, 0, 0.14, -0.129, 0.239, 0.027, 0.131, -0.24)
    for (const s of [-1, 1]) b.box(bronze, 0.109 * s, 0.087, 0.067, 0.089, 0.126, 0.016, 0, s * 1.1)
  } else b.add(head, 0, 0, 0, 0.308, 0.31, 0.33)
  if (role) {
    const cross = role === 'centurion'
    for (let j = -6; j <= 6; j++) {
      const a = j * 0.16
      const x = sin(a) * 0.294
      const y = 0.14 + 0.276 * cos(a)
      b.box(j % 2 ? 0xc52920 : c.crest, cross ? x : 0, y, cross ? 0 : x,
        0.055, cross ? 0.17 : 0.134, 0.069, 0, cross ? 0 : -PI / 2, -a)
      b.box(gold, cross ? x * 0.73 : 0, 0.14 + 0.203 * cos(a), cross ? 0 : x * 0.73,
        0.044, 0.031, 0.073, 0, cross ? 0 : -PI / 2, -a)
    }
  }
  return b.finish()
}

function arm(c, lower, simple) {
  const b = new Batch()
  if (simple) {
    if (lower) b.bands(5, [[-0.345, 0.071, 0.079], [-0.22, 0.07, 0.07, skin], [0.039, 0.085, 0.08, skin]], skin, skin)
    else b.bands(5, [[-0.373, 0.075, 0.08], [-0.21, 0.102, 0.104, skin],
      [-0.073, 0.109, 0.13, c.tunic], [0.065, 0.102, 0.121, 0x91b1bf]], 0x91b1bf)
    return b.finish()
  }
  if (lower) {
    b.bands(6, [[-0.28, 0.046, 0.05], [-0.172, 0.055, 0.06, leather],
      [-0.037, 0.067, 0.068, skin], [0.035, 0.059, 0.065, skin]], skin)
    b.bead(skin, 0, -0.298, 0, 0.072, 0.083, 0.078)
  } else {
    b.bands(6, [[-0.376, 0.056, 0.062], [-0.21, 0.089, 0.089, skin],
      [-0.075, 0.105, 0.124, c.tunic], [0.023, 0.109, 0.131, 0x91b1bf],
      [0.084, 0.056, 0.071, 0x91b1bf]], 0x91b1bf, skin)
  }
  return b.finish()
}

function leg(lower, greaves, simple) {
  const b = new Batch()
  if (simple && lower) {
    b.bands(5, [[-0.376, 0.069, 0.076], [-0.277, 0.063, 0.07, leather],
      [0.04, 0.093, 0.094, skin]], skin)
    b.box(leather, 0, -0.39, 0.045, 0.151, 0.1, 0.28)
    return b.finish()
  }
  if (lower) {
    b.bands(6, [[-0.385, 0.057, 0.058], [-0.284, 0.056, 0.062, leather],
      [-0.137, 0.079, 0.088, greaves ? bronze : skin], [0.044, 0.076, 0.081, greaves ? bronze : skin]], skin)
    if (greaves) b.box(gold, 0, -0.116, 0.074, 0.034, 0.314, 0.024, -0.08)
    b.box(0x412424, 0, -0.422, 0.045, 0.151, 0.036, 0.28)
    b.box(leather, 0, -0.377, 0.042, 0.143, 0.066, 0.269)
    for (const z of [0.041, 0.117]) b.box(0xbb8050, 0, -0.364, z, 0.148, 0.061, 0.033)
  } else b.bands(6, [[-0.423, 0.078, 0.084], [0.04, 0.114, 0.124, skin]], skin, skin)
  return b.finish()
}

// The supporting sole rolls heel to toe. Its contacting edge travels backwards
// exactly 0.88 m in half a cycle. Hip height absorbs the change in leg reach.
function step(thigh, shin, phase, s) {
  const moving = phase !== undefined
  const arc = moving ? s * Math.asin(sin(phase)) * 1.76 / (2 * PI) : 0
  const lift = moving ? Math.max(0, -s * cos(phase)) : 0
  plant(thigh, shin, s, arc, lift)
}

// Also used for the leading foot in a lunge.
function plant(thigh, shin, s, arc, lift) {
  const edge = arc > 0 ? 0.185 : -0.095
  const roll = Math.asin((arc - edge) / Math.hypot(0.84, edge)) + Math.atan2(edge, 0.84)
  const bend = 0.806 * lift
  const pitch = roll - 0.52 * bend
  thigh.position.set(s * 0.121, 0.4 * cos(pitch) + 0.44 * cos(pitch + bend) +
    (pitch + bend > 0 ? 0.185 : -0.095) * sin(pitch + bend) + lift * 0.091, 0)
  thigh.rotation.x = pitch
  shin.rotation.x = bend
}

// One contiguous position stream for the rigid limb sections. Flat-shaded
// lighting derives face normals from the deformed positions in the shader.
function transform(dst, start, src, matrix, i = 0, end = src.length) {
  const m = matrix.elements
  while (i < end) {
    const x = src[i], y = src[i + 1], z = src[i + 2]
    i += 3
    dst[start++] = m[0] * x + m[4] * y + m[8] * z + m[12]
    dst[start++] = m[1] * x + m[5] * y + m[9] * z + m[13]
    dst[start++] = m[2] * x + m[6] * y + m[10] * z + m[14]
  }
}

function movingParts(a, c, role, simple, head) {
  const b = new Batch()
  const parts = []
  function part(node, geo, parent) {
    const p = { node, parent, matrix: new T.Matrix4(), start: b.pos.length, src: geo.attributes.position.array }
    parts.push(p)
    b.add(geo)
    return p
  }
  for (const i of [1, 3]) {
    const thigh = part(a.limbs[i], leg(false))
    part(a.joints[i], leg(true, role === 'centurion', simple), thigh)
  }
  const length = b.pos.length
  const body = { matrix: a.body.matrix }
  for (const i of [0, 2]) {
    const upper = part(a.limbs[i], arm(c, false, simple), body)
    part(a.joints[i], arm(c, true, simple), upper)
  }
  part(a.head, helmet(head, c, role, simple), body)
  const geo = b.finish()
  const pos = geo.attributes.position.setUsage(T.DynamicDrawUsage)
  function update() {
    a.body.updateMatrix()
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]
      p.node.updateMatrix()
      if (p.parent) p.matrix.multiplyMatrices(p.parent.matrix, p.node.matrix)
      else p.matrix.copy(p.node.matrix)
      transform(pos.array, p.start, p.src, p.matrix)
    }
    pos.needsUpdate = true
  }
  return { geo, update, length, knee: parts[1].start }
}

function build(id, side, role, simple = false) {
  const c = colours(side)
  const a = person(id, false, drillKit, true)
  const centurion = role === 'centurion'
  const material = a.weapon.material
  const shell = new Batch()
  shell.add(torso(c, role, simple))
  const sheath = a.body.getObjectByName('scabbard')
  const hip = centurion ? 0.283 : -0.283
  shell.add(sheath.geometry, hip, 1.003, 0.016, 0.49, 0.58, 0.61, -1.25)
  const holster = pose(hip, 1.103, 0.049, PI - 1.25)
  const torsoCount = shell.pos.length / 3
  shell.add(sword(true), hip, 1.103, 0.049, 1, 1, 1, PI - 1.25)
  const uniform = shell.finish()
  // Keep person()'s pivots and hand items. Replace the separate rendered
  // joints with transforms so the whole moving batch costs one draw.
  const head = a.head.geometry
  a.body.clear()
  a.rig.clear()
  a.g.scale.setScalar(1)
  a.g.updateMatrix = T.Object3D.prototype.updateMatrix
  a.mantle = null
  a.head = new T.Group()
  a.head.name = 'head'
  a.head.position.set(0, 1.52, 0)
  a.body.add(new T.Mesh(uniform, material), a.head)
  a.rig.add(a.body)
  for (let i = 0; i < 4; i++) {
    const upper = new T.Group(), lower = new T.Group()
    a.limbs[i] = upper
    a.joints[i] = lower
    upper.add(lower)
    lower.position.y = i % 2 ? -0.4 : -0.345
    if (i % 2) a.rig.add(upper)
    else {
      upper.position.set(i ? 0.315 : -0.315, 1.393, 0)
      a.body.add(upper)
    }
  }
  const moving = movingParts(a, c, role, simple, head)
  a.rig.add(new T.Mesh(moving.geo, material))
  a.weapon.geometry = role ? staff(centurion) : sword(false)
  a.held = centurion ? 'vitis' : role ? 'hastile' : 'gladius'
  a.rig.add(a.weapon)
  if (centurion) a.buckler = null
  else {
    a.buckler.geometry = shieldGeometry(c)
    a.rig.add(a.buckler)
  }
  a.drill = {
    role, holster, uniform, torsoCount, shields: shieldPoses, weapon: a.weapon.geometry,
    blade: role ? sword(false) : a.weapon.geometry,
    pilum: !role && !simple ? pilumGeometry() : null,
    release: { delay: 0.285, hand: new T.Vector3() },
    step, plant, update: moving.update,
  }
  a.g.traverse((node) => { node.frustumCulled = false })
  animate(a, 0, 0, false)
  return { a, moving }
}

export function soldierRig(id, side) {
  return build(id, side).a
}

export function centurionRig() {
  return build('vettius', 1, 'centurion').a
}

export function optioRig() {
  return build('optio', 1, 'optio').a
}

export function soldierGeometry(side, lod = 'near') {
  if (lod === 'far') return farMan(colours(side))
  const { a, moving } = build('clodian', side, null, true)
  const b = new Batch()
  b.add(moving.geo)
  b.add(a.drill.uniform)
  const geo = b.finish()
  const pos = geo.attributes.position.setUsage(T.DynamicDrawUsage)
  geo.userData.legs = pos.array.slice(0, moving.length)
  geo.userData.knee = moving.knee
  geo.userData.range = { start: 0, count: moving.length }
  return geo
}

const thigh = new T.Group(), shin = new T.Group(), joint = new T.Matrix4(), bind = new T.Matrix4()
shin.position.y = -0.4
export function marchLegs(geo, phase) {
  const { legs, knee } = geo.userData
  if (!legs || phase === geo.userData.phase) return
  geo.userData.phase = phase
  const pos = geo.attributes.position
  if (phase === undefined) pos.array.set(legs)
  else {
    const half = legs.length / 2
    for (let i = 0; i < 2; i++) {
      const start = i * half
      step(thigh, shin, phase, i ? 1 : -1)
      thigh.updateMatrix()
      shin.updateMatrix()
      joint.multiplyMatrices(thigh.matrix, shin.matrix)
      thigh.matrix.multiply(bind.makeTranslation(i ? -0.121 : 0.121, -0.84, 0))
      joint.multiply(bind.makeTranslation(i ? -0.121 : 0.121, -0.44, 0))
      transform(pos.array, start, legs, thigh.matrix, start, start + knee)
      transform(pos.array, start + knee, legs, joint, start + knee, start + half)
    }
  }
  pos.clearUpdateRanges()
  pos.updateRanges.push(geo.userData.range)
  pos.needsUpdate = true
}
