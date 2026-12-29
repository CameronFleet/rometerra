import * as T from 'three'
import { kit } from '../../art.js'
import { pawPose } from '../graphics/animation.js'

const black = 0x1d1715, rust = 0xa8542a, white = 0xf4efe6
const nose = 0x100e10, pink = 0xdf7775
const sides = [-1, 1]

// Stack bevelled horizontal sections like the kit's sheared leg boxes.
// The same rim serves both adjoining bands, including changes of coat colour.
// Each row gives height, centre Z, half width, half depth, colour above,
// and optionally half the width of the front face (blaze or bib).
export function sculpt(draw) {
  const positions = [], colors = []
  const tint = new T.Color()
  function triangle(a, b, c, colour) {
    positions.push(...a, ...b, ...c)
    tint.setHex(colour)
    for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b)
  }
  function loft(x, rows, n = 8) {
    let previous
    rows.forEach(([y, z, w, d, colour, front = w * 0.56], i) => {
      const rim = n === 3 ? [[-w, d], [w, d], [0, -d]]
        : n === 4 ? [[-w, d], [w, d], [w, -d], [-w, -d]]
        : n === 6 ? [[-front, d], [front, d], [w, 0], [front, -d], [-front, -d], [-w, 0]]
        : [[-front, d], [front, d], [w, d * 0.45], [w, -d * 0.5],
          [w * 0.56, -d], [-w * 0.56, -d], [-w, -d * 0.5], [-w, d * 0.45]]
      const ring = rim.map(([u, v]) => [x + u, y, z + v])
      if (previous) {
        const band = rows[i - 1][4]
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n
          const paint = typeof band === 'number' ? band : band[j] ?? black
          triangle(previous[j], previous[k], ring[k], paint)
          triangle(previous[j], ring[k], ring[j], paint)
        }
      }
      if (!i || i === rows.length - 1) {
        const cap = i ? ring : ring.slice().reverse()
        for (let j = 2; j < n; j++) triangle(cap[0], cap[j - 1], cap[j], colour)
      }
      previous = ring
    })
  }
  // Bake a local rotation about the origin into just the following parts.
  function place(x, y, z, pitch, roll, parts) {
    const start = positions.length
    parts()
    const rotation = new T.Euler(pitch, 0, roll, 'YXZ')
    const v = new T.Vector3()
    for (let i = start; i < positions.length; i += 3) {
      v.fromArray(positions, i).applyEuler(rotation)
      positions[i] = x + v.x
      positions[i + 1] = y + v.y
      positions[i + 2] = z + v.z
    }
  }
  draw(loft, place, triangle)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function head(loft, place, triangle, sniff) {
  // The broad skull narrows abruptly above the bridge of the muzzle.
  loft(0, [
    [-0.123, -0.008, 0.085, 0.085, black],
    [-0.082, 0, 0.136, 0.12, { 0: white, 1: rust, 7: rust }, 0.055],
    [-0.008, 0, 0.14, 0.132, { 0: white }, 0.035],
    [0.095, -0.01, 0.134, 0.127, { 0: white }, 0.024],
    [0.145, -0.022, 0.096, 0.087, black, 0.016],
  ])
  loft(0, [
    [-0.099, 0.146, 0.072, 0.07, white],
    [-0.047, 0.15, 0.1, 0.09, white],
    [0.004, 0.147, 0.065, 0.064, white],
  ], 6)
  loft(0, [
    [-0.052, 0.232, 0.037, 0.027, nose],
    [-0.003, 0.226, 0.057, 0.039, nose],
  ], 6)
  if (!sniff) {
    loft(0, [[-0.128, 0.133, 0.058, 0.056, nose], [-0.09, 0.14, 0.076, 0.077, nose]], 6)
    loft(0, [[-0.164, 0.213, 0.028, 0.012, pink], [-0.105, 0.2, 0.042, 0.021, pink]], 6)
  }
  for (const s of sides) {
    // Pointed folded ears hang down even when the nose is to the ground.
    place(s * 0.136, 0.098, -0.018, sniff ? -0.9 : 0, s * 0.16, () =>
      loft(0, [
        [-0.214, 0.018, 0.017, 0.024, black],
        [-0.072, 0, 0.05, 0.083, 0x281f1c],
        [0.018, -0.01, 0.036, 0.06, black],
      ], 4))
    // Low pyramids set into the sloped face, with a catchlight on each eye.
    function spot(y, z, w, h, colour) {
      const x = s * 0.077
      const a = [x - w, y, z + s * w * 0.68], b = [x, y - h, z]
      const c = [x + w, y, z - s * w * 0.68], d = [x, y + h, z]
      const tip = [x + s * 0.005, y, z + 0.026]
      triangle(a, b, tip, colour)
      triangle(b, c, tip, colour)
      if (colour === nose) {
        const glint = [x, y + h * 0.52, z + 0.016]
        triangle(c, d, glint, colour)
        triangle(d, a, glint, colour)
        triangle(a, tip, glint, colour)
        triangle(tip, c, glint, white)
      } else {
        triangle(c, d, tip, colour)
        triangle(d, a, tip, colour)
      }
      triangle(a, d, c, colour)
      triangle(a, c, b, colour)
    }
    spot(0.074, 0.079, 0.04, 0.029, rust)
    spot(0.021, 0.094, 0.025, 0.023, nose)
  }
}

function leg(loft, index, pose, sit) {
  const fore = index % 2
  const x = (index < 2 ? 1 : -1) * (sit && !fore ? 0.147 : 0.105)
  const z = fore ? 0.25 : -0.275
  const { forward, height, lifted } = pose == null ? { forward: 0, height: 0.04 } : pawPose(pose, index)
  const paw = sit && !fore ? 0.052 : z + forward
  const wrist = paw - 0.018
  const joint = fore ? wrist + (lifted ? 0.086 : -forward * 0.25) : wrist - 0.024 - forward * 0.25
  const upper = sit && !fore ? [
    [0.165, -0.048, 0.081, 0.121, black],
    [0.34, -0.154, 0.054, 0.084, black],
  ] : [
    [fore ? 0.227 : lifted ? 0.218 : 0.174, joint, 0.044, 0.055, rust],
    [0.305, z + (fore ? forward * 0.31 - 0.026 : forward * 0.45 + 0.025), 0.065, fore ? 0.078 : 0.112, black],
    [0.535, z - (fore ? 0.022 : 0), 0.073, fore ? 0.094 : 0.135, black],
  ]
  loft(x, [
    [height - 0.04, paw, 0.06, 0.076, white],
    [height, paw, 0.063, 0.079, white],
    [height + 0.04, wrist, 0.045, 0.049, rust],
    ...upper,
  ], 6)
}

function dog(pose, sniff = 0, sit = false) {
  const nod = pose == null ? 0 : pose % 2 ? 0.014 : -0.014
  const roll = pose == null ? 0 : pose < 2 ? 0.039 : -0.039
  return sculpt((loft, place, triangle) => {
    place(0, sit ? 0 : 0.5, 0, 0, roll, () => loft(0, sit ? [
      [0, -0.225, 0.137, 0.135, black],
      [0.16, -0.157, 0.197, 0.265, black],
      [0.37, -0.018, 0.18, 0.285, black],
      [0.59, 0.095, 0.163, 0.216, black],
      [0.72, 0.154, 0.118, 0.145, black],
    ] : [
      [-0.203, 0.104, 0.114, 0.26, black],
      [-0.128, 0.002, 0.171, 0.409, black],
      [0.005, -0.02, 0.185, 0.438, black],
      [0.137, -0.021, 0.166, 0.4, black],
      [0.196, 0.001, 0.107, 0.329, black],
    ]))
    const bib = { 0: white }
    const cross = { 0: white, 1: white, 7: white }
    const neck = sniff ? [
      [0.188, 0.515, 0.116, 0.089, white],
      [0.26, 0.454, 0.146, 0.144, bib, 0.066],
      [0.348, 0.444, 0.164, 0.216, black],
      [0.448, 0.411, 0.168, 0.239, black],
      [0.59, 0.312, 0.17, 0.194, black],
      [0.68, 0.223, 0.126, 0.107, black],
    ] : [
      [0.275, 0.298, 0.092, 0.071, black],
      [0.318, 0.304, 0.145, 0.112, cross, 0.056],
      [0.415, 0.303, 0.187, 0.163, bib, 0.078],
      [0.55, 0.296, 0.196, 0.183, bib, 0.064],
      [0.699, 0.302, 0.17, 0.159, bib, 0.058],
      [0.795, 0.36, 0.122, 0.111, black, 0.051],
    ]
    if (sit) {
      for (const side of sides)
        loft(side * 0.138, [[0, -0.188, 0.062, 0.135, black], [0.235, -0.12, 0.091, 0.169, black]], 6)
      for (const row of neck) row[1] -= (row[0] - 0.275) * 0.34
    }
    loft(0, neck)
    for (let i = 0; i < 4; i++) leg(loft, i, pose, sit)
    const face = () => head(loft, place, triangle, sniff)
    if (sniff) place(0, sniff === 1 ? 0.281 : 0.308, sniff === 1 ? 0.623 : 0.607, 1.04, 0, face)
    else place(0, 0.788 + nod, sit ? 0.302 : 0.48, sit ? -0.07 : 0.09 - nod * 3, -roll, face)
  })
}

export const tailMount = {
  walk: { x: 0, y: 0.566, z: -0.414, lift: 0.13 },
  stand: { x: 0, y: 0.566, z: -0.414, lift: 0 },
  sniff: { x: 0, y: 0.566, z: -0.414, lift: 0.05 },
  sit: { x: 0, y: 0.2004, z: -0.337, lift: 0.46 },
}

export function bernerTail() {
  return sculpt((loft, place) => {
    place(0, 0, 0, -Math.PI / 2, 0, () => loft(0, [
      [0, 0, 0.048, 0.061, black],
      [0.133, -0.086, 0.071, 0.113, black],
      [0.245, -0.249, 0.084, 0.095, black],
      [0.354, -0.312, 0.064, 0.087, white],
      [0.472, -0.388, 0.033, 0.066, white],
      [0.513, -0.399, 0.009, 0.016, white],
    ], 6))
  })
}

export function bernerPoses() {
  return {
    walk: [0, 1, 2, 3].map(p => dog(p)),
    stand: dog(),
    sniff: [dog(null, 1), dog(null, 2)],
    sit: dog(null, 0, true),
    far: farDog(),
  }
}

function farDog() {
  return sculpt((loft) => {
    loft(0, [
      [0.305, 0, 0.13, 0.38, black],
      [0.54, 0, 0.177, 0.438, black],
      [0.69, 0, 0.14, 0.42, black],
    ], 4)
    for (const s of sides) {
      for (const z of [-0.28, 0.25])
        loft(0.1 * s, [[0, z, 0.05, 0.063, rust], [0.41, z, 0.067, 0.102, black]], 3)
    }
    loft(0, [[0.56, 0.404, 0.16, 0.164, black], [0.909, 0.463, 0.143, 0.12, black]], 4)
    loft(0, [[0.654, 0.607, 0.089, 0.083, white], [0.788, 0.63, 0.071, 0.088, white]], 4)
    loft(0, [
      [0.142, -0.853, 0.035, 0.054, white],
      [0.239, -0.748, 0.066, 0.087, black],
      [0.584, -0.425, 0.057, 0.084, black],
    ], 3)
  })
}

// Nose and wheelZ are offsets from the dog's origin. Width includes the
// outer faces of the small wheel's two crossed battens.
export const cartLayout = {
  wheelX: 0.45, wheelZ: -1.475, wheelRadius: 0.32, wheelY: 0.32,
  nose: 0.745, length: 2.7, width: 1,
}

const { box, cyl, batch } = kit
const { wood, dark, gold, brick } = kit.colours
const wine = 0x7a2a2a

function crock(z) {
  // Cream slip, terracotta foot and two lug handles. Leave the milk
  // uncovered with a little spilling over the lip on the camera sides.
  const cream = 0xffe7bb
  cyl(0, 0.475, z, 0.129, 0.09, brick, 10, 1.22)
  cyl(0, 0.608, z, 0.156, 0.186, cream, 10, 1.26)
  cyl(0, 0.759, z, 0.197, 0.12, cream, 10, 0.72)
  cyl(0, 0.823, z, 0.155, 0.05, brick, 10)
  cyl(0, 0.85, z, 0.134, 0.016, 0xffffff, 10)
  for (const s of sides) {
    box(s * 0.207, 0.74, z, 0.034, 0.127, 0.052, brick, -s * 0.35)
    box(s * 0.186, 0.799, z, 0.11, 0.036, 0.052, brick, -s * 0.17)
    box(s * 0.124, 0.85, z + 0.043, 0.054, 0.014, 0.044, 0xffffff)
    box(s * 0.148, 0.819, z + 0.043, 0.015, 0.07, 0.033, 0xffffff)
  }
}

export function milkCart() {
  const { wheelZ: z, wheelY, wheelX } = cartLayout
  box(0, wheelY, z, wheelX * 2, 0.111, 0.116, dark)
  box(0, 0.4, z, 0.738, 0.06, 0.96, wood)
  for (const s of sides) {
    box(s * 0.348, 0.49, z, 0.045, 0.141, 0.96, wine)
    box(s * 0.348, 0.565, z, 0.057, 0.031, 0.96, wood)
    box(0, 0.49, z + s * 0.454, 0.66, 0.139, 0.048, wood)
    for (const end of sides)
      box(s * 0.346, 0.509, z + end * 0.438, 0.068, 0.172, 0.066, dark)
    crock(z + s * 0.212)
  }

  // Pad over the withers, curved breast band, brass shaft pins.
  box(0, 0.697, 0.062, 0.276, 0.055, 0.138, wine)
  for (const s of sides) {
    box(s * 0.245, 0.441, -0.609, 0.045, 0.054, 1.61, wood, 0, 0, -0.085)
    box(s * 0.167, 0.645, 0.062, 0.048, 0.172, 0.125, wine, s * 0.55)
    box(s * 0.211, 0.548, 0.062, 0.054, 0.151, 0.112, wine)
    box(s * 0.212, 0.51, 0.226, 0.042, 0.084, 0.342, wine)
    box(s * 0.14, 0.51, 0.437, 0.045, 0.084, 0.204, wine, 0, -s * 0.941)
    cyl(s * 0.26, 0.51, 0.062, 0.041, 0.06, gold, 8, 1, Math.PI / 2)
  }
  box(0, 0.51, 0.491, 0.155, 0.084, 0.046, wine)
  cyl(0, 0.51, 0.52, 0.046, 0.025, gold, 8, 1, 0, 0, Math.PI / 2)
  return batch(new T.Group()).geometry
}
