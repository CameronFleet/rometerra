// Facing +Z. Bake the same coloured triangles into the film and the stable yard.
import * as T from 'three'
import { hoofPose } from '../graphics/animation.js'

const coats = { bay: 0x99512f, chestnut: 0xb95e34, dun: 0xc69961, grey: 0xd2c9bc }
const leather = 0x49251d, gold = 0xe9af4a, hoof = 0x30272a
export const seat = 1.54
const stride = (trot) => trot ? 3.2 : 1.28
export function horsePhase(distance, trot = false) {
  const cycle = distance / stride(trot)
  return (cycle - Math.floor(cycle)) * 8
}

// LH, LF, RH, RF. The six support samples retreat by exactly one frame's travel.
// At the trot, push off in diagonal pairs with a frame airborne between them.
export function horseLeg(frame, leg, trot = false) {
  const fore = leg % 2 === 1
  let reach = (leg < 2 ? -1 : 1) * (fore ? 0.055 : 0.105)
  let lift = 0
  if (frame >= 0 && trot) {
    const i = (frame + (leg === 0 || leg === 3 ? 0 : 4)) & 7
    const step = stride(trot) / 8
    reach = [step, 0, -step, -0.4, -0.26, 0, 0.27, 0.4][i]
    lift = [0, 0, 0, 0.085, 0.21, 0.29, 0.18, 0.06][i]
  } else if (frame >= 0) {
    const step = stride(false) / 4
    const foot = hoofPose(frame / 2 + 3, leg, false, step)
    reach = foot.lifted ? (frame % 2 ? 0.17 : -0.17) : foot.forward + step / 4
    lift = foot.lifted ? (frame % 2 ? 0.13 : 0.17) : 0
  }
  const z = (fore ? 0.5 : -0.54) + reach
  const joint = fore ? 0.485 + reach * 0.54 + 0.82 * lift : -0.67 + reach * 0.42 - 0.33 * lift
  return { fore, x: leg < 2 ? 0.182 : -0.182, z, lift, joint }
}

export function horse(coat = 'bay', { frame = -1, trot = false, cart = false, far = false } = {}) {
  const hide = coats[coat] ?? coat
  const hair = coat === 'chestnut' ? 0x6a2d1b : coat === 'grey' ? 0x574f4d : 0x291e21
  const points = [], colours = []
  const inks = new Map()
  function tri(c, a, b, d) {
    if (!inks.has(c)) inks.set(c, new T.Color(c).toArray())
    const ink = inks.get(c)
    points.push(...a, ...b, ...d)
    colours.push(...ink, ...ink, ...ink)
  }
  // Join matching rings so that slim joints stay closed even at full stretch.
  function loft(rings, colour, caps = true) {
    const n = rings[0].length
    const first = rings[0], last = rings.at(-1)
    if (caps) for (let j = 2; j < n; j++) {
      tri(colour, first[0], first[j], first[j - 1])
      tri(last.ink ?? colour, last[0], last[j - 1], last[j])
    }
    for (let i = 1; i < rings.length; i++) {
      const a = rings[i - 1], b = rings[i], c = b.ink ?? colour
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        tri(c, a[j], a[k], b[k])
        tri(c, a[j], b[k], b[j])
      }
    }
  }
  // Each section is [height, forward, half width, depth, tint, lateral offset].
  // Horizontal rings run top to bottom. Vertical rings run rump to chest.
  function form(colour, n, rows, vertical = false, caps = true) {
    loft(rows.map(([y, z, w, r, ink, x = 0]) => {
      const ring = Array.from({ length: n }, (_, j) => {
        const a = j * 2 * Math.PI / n
        const u = x + w * Math.cos(a), v = r * Math.sin(a)
        return vertical ? [u, y + v, z] : [u, y, z + v]
      })
      ring.ink = ink
      return ring
    }), colour, caps)
  }

  // Round quarters, hollow of the back, high withers and a deep brisket.
  const barrel = [
    [1.12, -0.83, 0.13, 0.17], [1.12, -0.71, 0.295, 0.305],
    [1.12, -0.5, 0.345, 0.36], [1.105, -0.29, 0.31, 0.33],
    [1.055, -0.03, 0.355, 0.36], [1.075, 0.235, 0.35, 0.39],
    [1.13, 0.42, 0.32, 0.38], [1.11, 0.61, 0.29, 0.32], [1.12, 0.75, 0.15, 0.18],
  ]
  form(hide, far ? 4 : 8, far ? barrel.filter((_, i) => i % 2 === 0) : barrel, true)

  const nod = frame < 0 ? 0 : 0.038 * Math.cos(frame * Math.PI / 2)
  const neck = [
    [2.015 + nod, 0.865, 0.125, 0.105], [1.916 + nod, 0.81, 0.153, 0.195],
    [1.73 + nod * 0.7, 0.725, 0.172, 0.216], [1.545, 0.61, 0.21, 0.244],
    [1.38, 0.53, 0.264, 0.275], [1.12, 0.515, 0.24, 0.23],
  ]
  form(hide, far ? 4 : 6, far ? [neck[0], neck[2], neck[5]] : neck, false, false)
  const crest = neck.slice(0, 5).map(([y, z, , r]) => [y + 0.05, z - r, 0.085, 0.098])
  crest[0] = [2.076 + nod, 0.818, 0.113, 0.179]
  form(hair, 4, far ? [crest[0], crest[2], crest[4]] : crest)
  form(hair, far ? 3 : 6, far ? [[1.38, -0.76, 0.12, 0.12], [1.1, -0.97, 0.15, 0.13], [0.4, -1, 0.075, 0.07]] : [
    [1.385, -0.735, 0.085, 0.076], [1.27, -0.875, 0.119, 0.118],
    [1, -1.011, 0.132, 0.134], [0.65, -1.072, 0.105, 0.114], [0.36, -1.09, 0.05, 0.065],
  ])

  // From poll through cheek to lips. Tilt the cross-sections across the face.
  const face = [
    [1.947, 0.84, 0.103, 0.09], [1.919, 0.965, 0.17, 0.193],
    [1.85, 1.074, 0.157, 0.196], [1.751, 1.181, 0.12, 0.13],
    [1.727, 1.205, 0.126, 0.136, 0x351d17], [1.643, 1.285, 0.127, 0.119],
    [1.56, 1.35, 0.102, 0.084, 0x523732],
  ]
  const head = far ? [face[0], face[1], face[5], face[6]] : face
  loft(head.map(([y, z, w, r, ink]) => {
    const n = far ? 4 : 8
    const ring = Array.from({ length: n }, (_, j) => {
      const a = j * 2 * Math.PI / n
      return [w * Math.cos(a), y + nod + r * Math.sin(a) * 0.8, z + r * Math.sin(a) * 0.6]
    })
    ring.ink = ink
    return ring
  }), hide)
  for (const side of [-1, 1]) {
    const ear = side * 0.1
    form(hair, far ? 3 : 4, [
      [2.244 + nod, 0.985, 0.012, 0.012, hair, ear * 1.45],
      [1.975 + nod, 0.948, 0.063, 0.078, hide, ear],
    ])
    if (far) continue
    // Cheek strap from poll to noseband, with a brass stud at the join.
    const strap = [[0.12, 2.041, 0.927], [0.174, 1.918, 0.967], [0.16, 1.85, 1.074], [0.128, 1.727, 1.205]]
    const edge = (i, d) => [side * strap[i][0], strap[i][1] + nod, strap[i][2] + side * d]
    for (let i = 1; i < strap.length; i++) {
      tri(leather, edge(i - 1, -0.019), edge(i - 1, 0.019), edge(i, 0.019))
      tri(leather, edge(i - 1, -0.019), edge(i, 0.019), edge(i, -0.019))
    }
    for (const [y, z, x, r, colour] of [
      [1.957, 1.099, 0.144, 0.042, 0x1c1414], [1.641, 1.341, 0.105, 0.031, 0x1c1414],
      [1.731, 1.197, 0.131, 0.028, gold],
    ]) {
      const rim = [[r, 0], [0, r], [-r, 0], [0, -r]].map(([dy, dz]) => [side * x, y + nod + dy, z + dz])
      for (let j = 0; j < 4; j++) {
        const a = rim[j], b = rim[(j + 1) % 4]
        tri(colour, a, b, [side * x + 0.024, y + nod, z])
        tri(colour, b, a, [side * x - 0.024, y + nod, z])
      }
    }
  }
  if (!far) form(hair, 4, [
    [2.093 + nod, 1.012, 0.099, 0.131], [2.042 + nod, 1.006, 0.126, 0.177],
    [1.982 + nod, 1.205, 0.02, 0.026],
  ])

  for (let leg = 0; leg < 4; leg++) {
    const { fore, x, z, lift, joint } = horseLeg(frame, leg, trot)
    const knee = (fore ? 0.525 : 0.56) + lift * 0.55
    const upper = (fore ? 0.438 : -0.46) + (z - (fore ? 0.5 : -0.54)) * 0.24
    const fetlock = z - 0.066
    const rows = [
      [1.15, fore ? 0.466 : -0.51, 0.16, 0.25],
      [0.855 + lift * 0.36, upper, 0.144, fore ? 0.155 : 0.22],
      [knee + 0.07, joint + 0.29 * (upper - joint), 0.072, 0.103], [knee, joint, 0.075, 0.088, hair],
      [knee - 0.066, joint + 0.23 * (fetlock - joint), 0.048, 0.06, hair],
      [lift + 0.22, fetlock, 0.044, 0.048, hair], [lift + 0.172, fetlock, 0.062, 0.07, hair],
      [lift + 0.092, z - 0.019, 0.047, 0.055, hair],
      [lift + 0.079, z - 0.012, 0.073, 0.083, hoof], [lift, z, 0.089, 0.111, hoof],
    ]
    const profile = far ? [rows[0], [knee, joint, 0.081, 0.095], rows[7], rows[9]] : rows
    form(hide, far ? 3 : 5, profile.map((row) => [...row.slice(0, 4), row[4], x]))
  }

  if (cart) {
    // Breast band wraps around the chest to the two shaft ends.
    for (const s of [-1, 1]) {
      const path = [[0, 0.79], [s * 0.25, 0.726], [s * 0.36, 0.53], [s * 0.45, 0.12]]
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1], [u, v] = path[i]
        const y = i === 3 ? 0.91 : 1.1
        const a = [x, 1.05, z], b = [u, y - 0.05, v], c = [u, y + 0.05, v], d = [x, 1.15, z]
        tri(leather, a, s > 0 ? b : d, c)
        tri(leather, a, c, s > 0 ? d : b)
      }
    }
  } else {
    // Drape the cloth over the ribs. A gold hem finishes in short tassels.
    for (const s of [-1, 1]) {
      const fold = [[0, 1.48], [0.257, 1.388], [0.361, 1.185], [0.366, 0.983], [0.366, 0.948]]
      const edge = (i, z) => [s * fold[i][0], fold[i][1], z]
      for (let i = 1; i < fold.length; i++) {
        const c = i === 4 ? gold : 0xb32724
        const a = edge(i - 1, -0.426), b = edge(i - 1, 0.269), d = edge(i, -0.426), e = edge(i, 0.269)
        tri(c, a, s > 0 ? b : d, e)
        tri(c, a, e, s > 0 ? d : b)
      }
      if (far) continue
      // Close the leading edge where the cloth leaves the shoulder.
      const inner = [s * 0.23, 1.08, 0.269]
      for (let i = 1; i < 5; i++) {
        tri(0x8c211e, inner, edge(s > 0 ? i : i - 1, 0.269), edge(s > 0 ? i - 1 : i, 0.269))
      }
      for (let j = 0; j < 9; j++) {
        const z = -0.39 + j * 0.078
        tri(gold, edge(4, z - s * 0.036), edge(4, z + s * 0.036), [s * 0.366, 0.897, z])
      }
      for (const end of [-0.31, 0.166]) {
        form(leather, 4, [[1.666, end, 0.03, 0.032, null, s * 0.181], [1.462, end, 0.085, 0.078, null, s * 0.144]])
      }
    }
    if (!far) form(leather, 6, [[seat, -0.075, 0.26, 0.328], [1.379, -0.075, 0.3, 0.35]])
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  g.computeVertexNormals()
  return [[g, null, new T.Matrix4()]]
}

export function horseFrames(coat, options = {}) {
  return Array.from({ length: 8 }, (_, frame) => horse(coat, { ...options, frame }))
}
