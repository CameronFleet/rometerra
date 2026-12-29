import * as T from 'three'
import { kit } from '../../art.js'
import { pawPose } from '../graphics/animation.js'
import { sculpt } from './berner-model.js'

// Ottonius Lanatus Maximus
const black = 0x1d1715, rust = 0xa8542a, white = 0xf4efe6
const wave = 0x2e2624, nose = 0x100e10, lip = 0x221619
const sides = [-1, 1]

// Twenty faces per lock. Normalize the shared facets so the dimensions
// below are half extents, just like the rings in sculpt().
const facets = new T.IcosahedronGeometry().attributes.position
const radius = Math.max(...facets.array)
function curls(triangle) {
  return (x, y, z, w, h, d, colour = black) => {
    const point = i => [x + w * facets.getX(i) / radius, y + h * facets.getY(i) / radius,
      z + d * facets.getZ(i) / radius]
    for (let i = 0; i < facets.count; i += 3)
      triangle(point(i), point(i + 1), point(i + 2), colour)
  }
}

function coat(loft, place, curl, sit, roll) {
  // The saddle pitches up from the haunches when sitting. Stagger the
  // locks along the spine and flanks so their scallops overlap.
  place(0, sit ? 0.395 : 0.51, sit ? -0.064 : -0.025, sit ? -0.84 : 0, roll, () => {
    loft(0, [
      [-0.171, 0.04, 0.108, 0.272, black],
      [-0.08, 0, 0.174, 0.39, black],
      [0.059, 0, 0.18, 0.402, black],
      [0.135, 0, 0.108, 0.316, black],
    ], 6)
    curl(0, 0.065, -0.307, 0.154, 0.115, 0.142)
    curl(0, 0.111, -0.142, 0.143, 0.093, 0.122, wave)
    curl(0, 0.104, 0.031, 0.149, 0.083, 0.12)
    curl(0, 0.096, 0.195, 0.16, 0.105, 0.122)
    for (const s of sides) {
      curl(s * 0.111, -0.026, -0.289, 0.103, 0.155, 0.128)
      curl(s * 0.138, 0.013, -0.128, 0.081, 0.145, 0.118)
      curl(s * 0.132, -0.036, 0.018, 0.08, 0.137, 0.123, wave)
      curl(s * 0.126, -0.012, 0.18, 0.103, 0.169, 0.121)
    }
  })
}

function ruff(loft, place, curl, sit, sniff) {
  const bib = { 0: white }, cross = { 0: white, 1: white, 7: white }
  const base = sniff ? [0, 0.515, 0.333, 2.16] : [0, 0.47, 0.284, sit ? -0.3 : 0]
  place(...base, 0, () => {
    loft(0, [
      [-0.176, 0.01, 0.099, 0.068, bib, 0.047],
      [-0.09, 0.015, 0.164, 0.15, cross, 0.069],
      [0.001, 0.013, 0.19, 0.183, bib, 0.074],
      [0.158, 0.006, 0.168, 0.165, bib, 0.054],
      [0.308, 0.053, 0.122, 0.121, black, 0.045],
    ])
    for (const s of sides) {
      curl(s * 0.132, 0.106, 0.023, 0.093, 0.136, 0.151, wave)
      curl(s * 0.117, 0.206, 0.037, 0.082, 0.106, 0.117)
      curl(s * 0.093, -0.042, 0.139, 0.068, 0.063, 0.054, white)
    }
  })
}

function leg(loft, curl, index, pose, sit) {
  const fore = index % 2, folded = sit && !fore
  const x = (index < 2 ? 1 : -1) * (folded ? 0.15 : 0.105)
  const z = fore ? 0.25 : -0.275
  const { forward, height, lifted } = pose == null ? { forward: 0, height: 0.04 } : pawPose(pose, index)
  const paw = folded ? 0.051 : z + forward
  const joint = paw - 0.02 + (fore && lifted ? 0.085 : -forward * 0.26)
  const knee = z + forward * 0.4 + (fore ? -0.022 : 0.024)
  const upper = folded ? [
    [0.144, -0.028, 0.062, 0.104, black],
    [0.192, -0.165, 0.076, 0.151, black],
  ] : [
    [lifted ? 0.24 : 0.204, joint - (fore ? 0 : 0.047), 0.044, 0.053, rust],
    [0.33, knee, 0.059, fore ? 0.069 : 0.096, black],
    [0.525, z, 0.075, 0.11, black],
  ]
  loft(x, [
    [height - 0.04, paw, 0.044, 0.061, white],
    [height, paw, 0.056, 0.078, white],
    [height + 0.04, paw - 0.019, 0.04, 0.046, rust],
    ...upper,
  ], 4)
  if (folded) curl(x, 0.131, -0.169, 0.104, 0.131, 0.19)
  else curl(x, 0.303, knee, 0.078, 0.097, fore ? 0.083 : 0.113, rust)
}

function face(loft, place, triangle, curl, pitch) {
  loft(0, [
    [-0.109, -0.009, 0.084, 0.079, { 0: white, 1: rust, 7: rust }, 0.055],
    [-0.012, 0, 0.122, 0.13, { 0: white }, 0.033],
    [0.089, -0.006, 0.117, 0.122, { 0: white }, 0.022],
    [0.128, -0.021, 0.082, 0.092, black, 0.017],
  ])
  // Forelock, bridge, beard and the two halves of the moustache.
  curl(-0.013, 0.123, -0.025, 0.084, 0.069, 0.099, wave)
  curl(0, -0.035, 0.141, 0.085, 0.052, 0.074, white)
  curl(0, -0.119, 0.133, 0.073, 0.054, 0.063, white)
  loft(0, [
    [-0.126, 0.171, 0.03, 0.029, lip],
    [-0.093, 0.163, 0.067, 0.043, lip],
  ], 3)
  loft(0, [
    [-0.046, 0.23, 0.031, 0.022, nose],
    [0.002, 0.229, 0.054, 0.037, nose],
  ], 4)
  for (const s of sides) {
    curl(s * 0.063, -0.061, 0.176, 0.059, 0.053, 0.063, white)
    curl(s * 0.072, 0.101, 0.013, 0.077, 0.058, 0.088)
    // Let the scalloped ears fall away from the eyes as he tips his nose down.
    place(s * 0.122, 0.073, -0.024, -pitch * 0.85, s * 0.14, () => {
      curl(s * 0.019, 0, 0, 0.067, 0.077, 0.091, wave)
      curl(s * 0.039, -0.094, 0.017, 0.068, 0.087, 0.102)
      curl(s * 0.027, -0.184, 0, 0.066, 0.074, 0.089, wave)
    })
    // A warm lower eyelid and a catchlight cut into the upper facet.
    const x = s * 0.069
    const cheek = (u, y, z) => [x + u, y, z - s * u * 0.7]
    const brow = [cheek(-0.035, 0.073, 0.087), cheek(0, 0.049, 0.092),
      cheek(0.035, 0.073, 0.087), cheek(0, 0.101, 0.085)]
    for (let i = 0; i < 4; i++) triangle(brow[i], brow[(i + 1) % 4], [x, 0.072, 0.112], rust)
    const eye = [cheek(-0.025, 0.035, 0.099), cheek(-0.024, 0.008, 0.102),
      cheek(0, -0.006, 0.104), cheek(0.024, 0.008, 0.102),
      cheek(0.025, 0.035, 0.099), cheek(0, 0.047, 0.098)]
    const tip = cheek(0, 0.023, 0.126)
    for (let i = 0; i < 5; i++)
      triangle(eye[i], eye[i + 1], tip, i === 1 || i === 2 ? 0x583523 : nose)
    const left = cheek(-0.015, 0.0302, 0.1098), top = cheek(0, 0.041, 0.105)
    triangle(eye[5], eye[0], left, nose)
    triangle(eye[5], left, top, nose)
    triangle(top, left, tip, white)
  }
}

export const ottoMouth = {
  walk: { x: 0, y: 0.682, z: 0.648 },
  stand: { x: 0, y: 0.682, z: 0.648 },
  sit: { x: 0, y: 0.708, z: 0.495 },
  sniff: { x: 0, y: 0.073, z: 0.64 },
}

function dog(name, frame = 0) {
  const sit = name === 'sit', sniff = name === 'sniff', walk = name === 'walk'
  const roll = walk ? (frame < 2 ? 0.036 : -0.036) : 0
  const pitch = sniff ? (frame ? 0.86 : 1.07) : sit ? -0.07 : walk && frame % 2 ? 0.01 : 0.08
  const bite = ottoMouth[name]
  return sculpt((loft, place, triangle) => {
    const curl = curls(triangle)
    coat(loft, place, curl, sit, roll)
    ruff(loft, place, curl, sit, sniff)
    for (let i = 0; i < 4; i++) leg(loft, curl, i, walk ? frame : null, sit)
    // Nod around the bite so a carried stick needs no per-frame transform.
    place(bite.x, bite.y, bite.z, pitch, -roll, () =>
      place(0, 0.107, -0.185, 0, 0, () => face(loft, place, triangle, curl, pitch)))
  })
}

export const ottoTailMount = {
  walk: { x: 0, y: 0.56, z: -0.407, lift: 0.1 },
  stand: { x: 0, y: 0.56, z: -0.407, lift: 0 },
  sit: { x: 0, y: 0.182, z: -0.322, lift: -0.68 },
  sniff: { x: 0, y: 0.56, z: -0.407, lift: 0.06 },
}

export function ottoTail() {
  return sculpt((loft, place, triangle) => {
    const curl = curls(triangle)
    place(0, 0, 0, -Math.PI / 2, 0, () => loft(0, [
      [0, 0, 0.05, 0.053, black],
      [0.143, 0.047, 0.074, 0.089, black],
      [0.263, 0.202, 0.071, 0.12, black],
    ], 6))
    curl(0, 0.083, -0.19, 0.094, 0.132, 0.099)
    curl(0, 0.191, -0.291, 0.11, 0.12, 0.128, wave)
    curl(0, 0.298, -0.265, 0.104, 0.103, 0.129)
    for (const s of sides) {
      curl(s * 0.068, 0.135, -0.274, 0.06, 0.09, 0.085)
      curl(s * 0.067, 0.251, -0.326, 0.069, 0.088, 0.081)
    }
    curl(0, 0.346, -0.161, 0.092, 0.08, 0.106, white)
    curl(0, 0.293, -0.082, 0.064, 0.07, 0.072, white)
  })
}

function farDog() {
  return sculpt(loft => {
    loft(0, [
      [0.325, 0, 0.132, 0.363, black],
      [0.536, -0.01, 0.199, 0.434, black],
      [0.696, 0, 0.141, 0.376, black],
    ], 4)
    for (const s of sides)
      for (const z of [-0.275, 0.25])
        loft(s * 0.105, [
          [0, z, 0.059, 0.068, white],
          [0.08, z, 0.055, 0.059, rust],
          [0.422, z, 0.081, 0.113, black],
        ], 3)
    loft(0, [[0.51, 0.339, 0.17, 0.163, black], [0.945, 0.47, 0.146, 0.117, black]], 4)
    loft(0, [[0.625, 0.596, 0.117, 0.105, white], [0.793, 0.609, 0.091, 0.123, white]], 3)
    loft(0, [
      [0.495, -0.434, 0.061, 0.104, black],
      [0.852, -0.687, 0.104, 0.133, white],
      [0.976, -0.54, 0.062, 0.088, white],
    ], 3)
  })
}

export function ottoPoses() {
  return {
    walk: [0, 1, 2, 3].map(i => dog('walk', i)),
    stand: dog('stand'),
    sit: dog('sit'),
    sniff: [dog('sniff'), dog('sniff', 1)],
    far: farDog(),
  }
}

export function stick() {
  const { wood, trim } = kit.colours
  return sculpt((loft, place) => {
    place(0, 0, 0, 0, -Math.PI / 2, () => {
      loft(0, [
        [-0.275, 0.01, 0.021, 0.019, wood],
        [-0.112, -0.007, 0.025, 0.025, wood],
        [0.144, 0.009, 0.022, 0.023, wood],
        [0.275, -0.004, 0.016, 0.016, trim],
      ], 6)
      loft(0, [[0.126, 0.007, 0.016, 0.017, wood], [0.209, 0.082, 0.01, 0.012, trim]], 4)
    })
  })
}
