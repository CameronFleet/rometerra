// Weapons point along local +Z. Keeping a separate wrist pivot lets the blade
// stay level through a thrust, the shaft go overhand and the sling wind up.
function armament(type, hand) {
  const steel = 0xb1ccdb
  if (type === 'sling') {
    for (const s of [-1, 1]) box(s * 0.073, 0, 0.64, 0.045, 0.045, 1.3, wood)
    rock(0, 0, 1.28, 0.171, 0.081, 0.23, 0xad512c)
    for (const z of [0.16, 1.12]) box(0, 0, z, 0.19, 0.058, 0.062, gold)
    const sling = batch(hand, 0, -0.298, 0)
    rock(0, 0.08, 1.28, 0.141, 0.14, 0.16, 0x333343)
    sling.bullet = batch(sling)
    // A tapering pair of streaks follows the pouch in its own orbital plane.
    for (let i = 0; i < 34; i++) {
      const angle = -0.132 * (i + 1),
        width = (34 - i) / 34
      box(
        1.28 * Math.sin(angle),
        0,
        1.28 * Math.cos(angle),
        0.174,
        0.097 * width,
        0.13 * width,
        i < 7 ? ivory : gold,
        0,
        angle,
      )
      if (i < 19)
        box(
          1.08 * Math.sin(angle),
          0,
          1.08 * Math.cos(angle),
          0.144,
          0.032 * width,
          0.042 * width,
          ivory,
          0,
          angle,
        )
    }
    sling.arc = batch(sling)
    sling.arc.visible = false
    return sling
  } else if (['pilum', 'hasta', 'trident'].includes(type)) {
    if (type === 'pilum') {
      // Leave the point at the throw animation's contact distance.
      cyl(0, 0, 0.075, 0.041, 1.79, wood, 6, 1, 0, 0, pi / 2)
      box(0, 0, 0.98, 0.114, 0.106, 0.24, 0x723722)
      for (const z of [0.92, 1.04]) box(0, 0, z, 0.12, 0.112, 0.025, 0x474651)
      cyl(0, 0, 1.6, 0.023, 1.04, steel, 6, 1, 0, 0, pi / 2)
      cyl(0, 0, 2.2, 0.074, 0.19, 0x506071, 4, 0, 0, 0, pi / 2)
      return batch(hand, 0, -0.298, 0)
    }
    const shaft = type === 'hasta' ? 1.74 : 1.28
    box(0, 0, (shaft - 0.82) / 2, 0.09, 0.092, shaft + 0.82, wood)
    box(0, 0, -0.8, 0.099, 0.095, 0.185, steel)
    for (const z of [-0.2, 0.2, shaft - 0.13]) box(0, 0, z, 0.114, 0.11, 0.09, gold)
    if (type === 'trident') {
      for (let j = -1; j <= 1; j++) box(0.16 * j, 0, 1.61, 0.065, 0.069, 0.7 - 0.14 * Math.abs(j), gold)
      box(0, 0, 1.31, 0.38, 0.089, 0.09, gold)
    } else {
      // Broad forged leaf and bronze socket.
      cyl(0, 0, 1.68, 0.092, 0.24, gold, 8, 0.81, 0, 0, pi / 2)
      cyl(0, 0, 1.89, 0.083, 0.24, steel, 6, 2.65, 0, 0, pi / 2)
      cyl(0, 0, 2.24, 0.22, 0.48, steel, 6, 0.025, 0, 0, pi / 2)
    }
  } else if (type === 'gladius' || type === 'pugio') {
    // M2: the gladius hispaniensis, a waisted blade (wide at the shoulders, narrower at
    // the middle, swelling again) with a long point; the pugio, a broad leaf with a
    // midrib, a waisted grip and a disc pommel.
    const dagger = type === 'pugio'
    const blade = dagger
      ? [[0.22, 0.1], [0.36, 0.078], [0.54, 0.096], [0.8, 0]]
      : [[0.22, 0.085], [0.54, 0.068], [0.91, 0.082], [1.24, 0]]
    box(0, 0, 0, 0.1, 0.115, dagger ? 0.36 : 0.42, dagger ? wine : wood)
    if (dagger) {
      for (const z of [-0.1, 0.06]) cyl(0, 0, z, 0.072, 0.03, gold, 8, 1, 0, 0, pi / 2)
      cyl(0, 0, -0.2, 0.12, 0.04, gold, 10, 1, 0, 0, pi / 2)
    } else rock(0, 0, -0.26, 0.11, 0.115, 0.11, gold)
    box(0, 0, 0.19, dagger ? 0.27 : 0.3, 0.12, 0.08, gold)
    // Both edges meet the raised midrib at one point.
    for (let i = 1; i < blade.length; i++) {
      const [a, w] = blade[i - 1], [b, v] = blade[i]
      for (const side of [-1, 1]) for (const face of [-1, 1]) {
        const ridge = [0, face * 0.036, a], tip = [0, v ? face * 0.036 : 0, b]
        const edge = [side * w, 0, a], next = [side * v, 0, b]
        const points = v ? [ridge, tip, edge, edge, tip, next] : [ridge, tip, edge]
        facet(steel, ...(side === face ? points : points.reverse()))
      }
    }
  } else if (type === 'fulmen') {
    const short = false,
      length = 0.92
    box(0, 0, 0, 0.1, 0.115, 0.51, short ? wine : wood)
    rock(0, 0, -0.26, 0.11, 0.115, 0.11, gold)
    box(0, 0, 0.19, short ? 0.283 : 0.399, 0.134, 0.11, gold)
    box(0, 0, 0.22 + length / 2, 0.167, 0.063, length, type === 'fulmen' ? 0xc73713 : steel)
    box(0, 0, 0.22 + length / 2, 0.038, 0.08, length, type === 'fulmen' ? 0xffdd38 : ivory)
    if(type==='fulmen')for(const i of [-1,1])cyl(i*.14,0,.37,.072,.38,gold,5,.02,0,0,pi/2)
    cyl(0, 0, 0.31 + length, 0.09, 0.19, steel, 4, 0.02, 0, 0, pi / 2)
  } else return null
  return batch(hand, 0, -0.298, 0)
}

function facet(tint, ...points) {
  const c = new T.Color(tint)
  for (const point of points) {
    pos.push(...point)
    colors.push(c.r, c.g, c.b)
  }
}

// Vertical strips as on the drill shield. Both faces share the curved rim.
function scutum(rim = gold, steps = 6) {
  const point = (i, side, inset = 0, back = false) => {
    const a = i * pi / (steps * 2), z = (0.48 - inset) * Math.sin(a)
    return [(back ? 0.265 : 0.33) - 0.84 * z * z, side * (0.78 - inset) * Math.cos(a), z]
  }
  for (let i = -steps; i < steps; i++) {
    for (const back of [false, true]) {
      const inset = back ? 0 : 0.04, tint = back ? wood : i % 2 ? red : 0x9f221e
      const a = point(i, -1, inset, back), b = point(i, 1, inset, back)
      const c = point(i + 1, -1, inset, back), d = point(i + 1, 1, inset, back)
      if (i > -steps) facet(tint, a, back ? c : b, back ? b : c)
      if (i < steps - 1) facet(tint, d, back ? b : c, back ? c : b)
    }
    for (const s of [-1, 1]) {
      const j = s > 0 ? i : i + 1, k = j + s
      const a = point(j, s), b = point(k, s)
      const c = point(j, s, 0.04), d = point(k, s, 0.04)
      const e = point(j, s, 0, true), f = point(k, s, 0, true)
      facet(rim, c, a, b, c, b, d, a, e, f, a, f, b)
    }
  }
  box(0.352, 0, 0, 0.062, 1.5, 0.077, rim)
}
function shield(type, hand) {
  // The horizontal grip is fastened to the boards under the boss.
  box(0, 0, 0, 0.075, 0.078, 0.445, wood)
  for (const s of [-1, 1]) box(0.128, 0, 0.202 * s, 0.292, 0.082, 0.057, wood)
  // The long shield is made from bowed boards. The smaller parma is round.
  if (type === 'scutum') {
    scutum()
  } else {
    cyl(0.22, 0, 0, 0.58, 0.108, gold, 16, 1, pi / 2)
    cyl(0.282, 0, 0, 0.523, 0.056, 0x277476, 16, 1, pi / 2)
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      box(0.31, 0.34 * Math.sin(a), 0.34 * Math.cos(a), 0.046, 0.058, 0.239, ivory, 0, 0, -a)
    }
  }
  rock(0.384, 0, 0, 0.114, 0.211, 0.209, gold)
  rock(0.434, 0, 0, 0.109, 0.147, 0.144, 0x906037)
  return batch(hand, 0, -0.25, 0)
}

function fading() {
  const m = lifted(rigid.clone())
  m.defines = { ...rigid.defines } // (three's copy drops them: on a hill he then stood in the air)
  m.forceSinglePass = true
  return m
}
// For ready.js: [a figure's mesh, its material while it fades].
export function figureKinds(root) {
  let some = null
  root.traverse((m) => { if (m.material === rigid) some ??= m })
  if (!some) return []
  const m = fading()
  m.transparent = true
  return [[some, m]]
}
// Ordinary figures use one shared material. Only allocate a private
// copy while a figure first crosses the camera's clearance envelope.
export function fadeFigure(group, show, dt) {
  if (show && !group.fadeMaterial) return
  if (!group.fadeMaterial) {
    group.fadeMaterial = fading()
    group.traverse((m) => {
      if (m.material === rigid) m.material = group.fadeMaterial
    })
  }
  const mat = group.fadeMaterial
  mat.opacity = T.MathUtils.clamp(mat.opacity + dt * (show ? 6 : -12), 0, 1)
  mat.transparent = mat.opacity < 1
  mat.depthWrite = !mat.transparent
  group.visible = mat.opacity > 0
}
// Stagger highlights on a continuous shirt. The belt covers the waist seam.
function hamata(steps = 20) {
  const course = (i, j) => {
    const y = 0.53 + j * 0.088, a = i * tau / steps
    const r = 0.327 + Math.abs(5 - j) * (j < 5 ? 0.015 : 0.02)
    return [r * Math.sin(a), y, r * Math.cos(a)]
  }
  for (let j = 0; j < 10; j++) for (let i = 0; i < steps; i++) {
    const a = course(i, j), b = course(i + 1, j)
    const c = course(i, j + 1), d = course(i + 1, j + 1)
    facet((i + j) % 2 ? 0x87959c : 0x6d7c84, a, b, c)
    facet(0x788890, c, b, d)
    if (!j) facet(0x53616b, a, [0, 0.53, 0], b)
    if (j === 9) facet(0x788890, c, d, [0, 1.41, 0])
  }
  // Doubled shoulders fold down to a bronze hook across the chest.
  for (const s of [-1, 1]) {
    rock(s * 0.32, 1.43, 0, 0.25, 0.116, 0.43, 0x9cadb4)
    box(s * 0.21, 1.344, 0.335, 0.23, 0.24, 0.086, 0x94a6ad, s * 0.18, s * 0.53)
    box(s * 0.19, 1.229, 0.351, 0.228, 0.03, 0.086, 0x55656e, s * 0.18, s * 0.53)
    cyl(s * 0.148, 1.29, 0.414, 0.046, 0.05, gold, 6, 1, 0, 0, pi / 2)
  }
  box(0, 1.29, 0.415, 0.296, 0.038, 0.033, gold)
}

