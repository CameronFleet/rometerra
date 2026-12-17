// Survey in coordinates of the 779px-wide AWMC plate. See FIDELITY.md.
export const bounds = [-820, 810, -730, 750]
const project = (a) => a.map(([x, y]) => [Math.round((x - 414) * 1.5), Math.round((y - 394) * 1.5)])
const banks = project([
  [188, -120],
  [212, -20],
  [226, 35],
  [220, 82],
  [199, 111],
  [162, 132],
  [76, 153],
  [42, 176],
  [26, 201],
  [34, 249],
  [55, 292],
  [110, 342],
  [153, 391],
  [180, 406],
  [212, 410],
  [264, 418],
  [292, 443],
  [304, 476],
  [298, 524],
  [265, 568],
  [193, 635],
  [143, 688],
  [130, 727],
  [128, 950],
])
// Cut the inside of each bend into short chords shared by ground, chart and collision.
export const river = banks.flatMap(([x, z], i) => {
  if (!i || i === banks.length - 1) return [[x, z]]
  return [i - 1, i + 1].map((j) => [x * 0.83 + banks[j][0] * 0.17, z * 0.83 + banks[j][1] * 0.17])
})
export const aqueducts = [
  [
    [665, 144],
    [695, 133],
    [718, 140],
    [785, 208],
  ],
  [
    [685, 259],
    [688, 200],
    [700, 182],
    [723, 183],
    [748, 203],
    [810, 319],
  ],
  [
    [359, 599],
    [384, 645],
    [458, 594],
    [510, 554],
    [624, 537],
    [719, 492],
    [840, 443],
  ],
].map(project)
export const bridges = project([
  [272, 423],
  [290, 448],
  [304, 492],
])
// Deck axis, shared by routing, the atlas and the timber or stone crossing.
export const decks = bridges.map(([x, z], i) => {
  const angle = [-1.04, -0.56, 0.29][i]
  const dx = Math.cos(angle),
    dz = Math.sin(angle)
  return { x, z, angle, dx, dz, length: i === 0 ? 66 : 50 }
})
export function onBridge(x, z, margin = 0) {
  return decks.some(
    (q) =>
      Math.abs((x - q.x) * q.dx + (z - q.z) * q.dz) <= q.length / 2 + margin &&
      Math.abs((z - q.z) * q.dx - (x - q.x) * q.dz) <= 5 + margin,
  )
}
export const hills = [
  ['Velia', 130, 33, 48, 68, 6],
  ['Capitol', -77, -44, 68, 98, 14],
  ['Palatine', 66, 128, 108, 90, 16],
  ['Aventine', -86, 353, 120, 126, 17],
  ['Caelian', 359, 249, 215, 112, 21],
  ['Oppian', 269, -52, 115, 110, 16],
  ['Esquiline', 447, -104, 142, 206, 22],
  ['Viminal', 205, -247, 95, 156, 17],
  ['Quirinal', 154, -482, 117, 245, 22],
  ['Janiculum', -580, 310, 115, 285, 27],
  ['Vatican plain', -654, -483, 155, 117, 4],
  ['Pincian', -74, -606, 125, 165, 13],
]
export const walls = [
  project([
    [329, 409],
    [330, 388],
    [356, 354],
    [368, 320],
    [386, 318],
    [408, 314],
    [425, 285],
    [419, 272],
    [411, 265],
    [415, 194],
    [407, 179],
    [492, 145],
    [523, 107],
    [560, 81],
    [570, 48],
    [620, 23],
    [643, 41],
    [687, 153],
    [706, 201],
    [684, 305],
    [682, 381],
    [657, 450],
    [644, 534],
    [519, 556],
    [474, 603],
    [467, 679],
    [412, 727],
    [369, 717],
    [367, 668],
    [315, 649],
    [299, 592],
    [272, 605],
    [282, 567],
    [318, 519],
  ]),
]
export const gates = project([
  [643, 41],
  [684, 305],
  [654, 480],
  [500, 574],
  [467, 679],
  [367, 668],
  [306, 642],
  [411, 265],
  [412, 212],
  [386, 318],
  [492, 145],
  [589, 544],
  [425, 285],
  [318, 519],
])
export const roads = [
  [
    [240, -104],
    [272, 0],
    [282, 45],
    [361, 307],
    [388, 330],
    [409, 375],
  ], // Flaminia
  [
    [410, 376],
    [444, 340],
    [486, 334],
    [548, 324],
    [579, 326],
    [640, 302],
    [684, 305],
    [878, 274],
  ],
  [
    [465, 332],
    [538, 251],
    [621, 149],
    [643, 41],
    [693, -112],
  ],
  [
    [546, 324],
    [665, 377],
    [785, 434],
    [960, 447],
  ],
  [
    [250, 411],
    [296, 434],
    [340, 428],
    [391, 411],
    [418, 402],
    [503, 432],
    [608, 458],
    [650, 480],
    [755, 561],
  ],
  [
    [-150, 473],
    [55, 453],
    [186, 442],
    [290, 448],
    [346, 444],
    [386, 412],
  ],
  [
    [308, 492],
    [342, 500],
    [394, 533],
    [500, 574],
    [548, 632],
    [797, 907],
  ],
  [
    [496, 574],
    [557, 605],
    [834, 815],
  ],
  [
    [318, 519],
    [298, 592],
    [311, 680],
    [356, 845],
  ],
  [
    [-150, 770],
    [84, 649],
    [209, 564],
    [275, 499],
    [304, 492],
  ],
  [
    [280, 448],
    [238, 394],
    [171, 333],
    [142, 244],
    [176, 100],
    [199, 80],
  ],
  [
    [425, 285],
    [449, 244],
    [492, 145],
    [535, 43],
    [563, -120],
  ],
  [
    [657, 450],
    [820, 425],
    [976, 393],
  ],
  [
    [463, 416],
    [488, 373],
    [586, 336],
    [639, 302],
  ],
  [
    [412, 727],
    [462, 614],
    [530, 559],
    [644, 534],
    [797, 486],
  ],
].map(project)
export const segments = (lines) =>
  lines.flatMap((line) =>
    line.slice(1).map(([X, Z], i) => {
      const [x, z] = line[i],
        l = Math.hypot(X - x, Z - z)
      return { x, z, X, Z, l, dx: (X - x) / l, dz: (Z - z) / l }
    }),
  )
export const water = segments([river]),
  paths = segments(roads)
export function near(arr, x, z, r) {
  for (const q of arr) {
    if (
      x < Math.min(q.x, q.X) - r ||
      x > Math.max(q.x, q.X) + r ||
      z < Math.min(q.z, q.Z) - r ||
      z > Math.max(q.z, q.Z) + r
    )
      continue
    const d = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
    if ((q.x + d * q.dx - x) ** 2 + (q.z + d * q.dz - z) ** 2 < r * r) return true
  }
  return false
}
export const ramparts = []
for (const q of segments(walls)) {
  const n = Math.ceil(q.l / 8)
  for (let j = 0; j < n; j++) {
    const x = q.x + (q.dx * q.l * (j + 0.5)) / n,
      z = q.z + (q.dz * q.l * (j + 0.5)) / n
    if (!near(paths, x, z, 10) && !gates.some(([a, b]) => Math.hypot(x - a, z - b) < 12))
      ramparts.push({ x, z, yaw: Math.atan2(-q.dz, q.dx), width: q.l / n + 0.4, tower: j % 6 === 0 })
  }
}
export const island = [-223, 43]
export function district(x, z) {
  if (x < -490 && z < -295) return 'Vaticanus'
  if (x < -395 && z > 315 && z < 450) return 'Horti Caesaris'
  if (x < -465 && z > 50) return 'Janiculum'
  if (x < -270 && z > 20 && z < 332) return 'Trans Tiberim'
  if (x < -235 && z > 332) return 'Emporium'
  if (x > 170 && z > 130) return z > 430 ? 'Via Appia' : 'Caelius'
  if (x > 390) return 'Esquiliae'
  if (x > 158 && z > -175) return 'Oppius'
  if (z < -190 && x > 30) return z < -354 ? 'Quirinalis' : 'Viminalis'
  if (z < -180 || (x < -142 && z < -22)) return 'Campus Martius'
  if (x < -192 && z < 74 && z > 18) return 'Insula Tiberina'
  if (z > 280) return 'Aventinus'
  if (z > 163 && x > -138) return 'Circus Maximus'
  if (x < -100) return 'Ripa Tiberis'
  if (z > 81 && x > -15) return 'Palatium'
  if (x < -44 && z < 0) return 'Capitolium'
  if (x > 62 || z < -78) return 'Subura'
  return z > 36 ? 'Horti' : 'Forum Romanum'
}
// Smooth, low slopes keep door thresholds, markers and actors on one surface.
export function elevation(x, z) {
  let h = 0
  for (const [_, a, b, w, d, r] of hills) {
    const t = Math.max(0, 1 - ((x - a) / w) ** 2 - ((z - b) / d) ** 2)
    h = Math.max(h, r * t * t * (3 - 2 * t))
  }
  return h
}
