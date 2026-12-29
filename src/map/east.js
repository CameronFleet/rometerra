// All elevations are measured from the street. Front ornaments face south.
import { settle } from './extent.js'
const sides = [-1, 1]
const halfTurn = Math.PI
const blue = 0x30666a
const soot = 0x382529
const clay = 0xe78a52
const straw = 0xd69943
const bronze = 0x93703b

function roof({ box, prism, brick, wine, wood, trim }, x, y, z, w, d, tile = brick) {
  const rise = w * 0.16
  const pitch = Math.atan(0.32)
  const slope = Math.hypot(w / 2, rise)
  prism(x, y, z, w * 0.98, rise * 0.98, d - 1.2, trim)
  for (const s of sides) {
    box(x + s * w / 4, y + rise / 2, z, slope, 0.32, d, tile, -s * pitch)
    for (let j = 1; j < d; j += 2)
      box(x + s * w / 4, y + rise / 2 + 0.17, z - d / 2 + j, slope, 0.13, 0.16, clay, -s * pitch)
    box(x + s * (w / 2 - 0.18), y - 0.15, z, 0.32, 0.34, d, wood)
    for (const end of sides)
      box(x + s * w / 4, y + rise / 2, z + end * d / 2, slope + 0.2, 0.48, 0.24, wine, -s * pitch)
  }
  box(x, y + rise + 0.19, z, 0.55, 0.36, d + 0.45, tile)
}

function door({ box, wood, dark, trim, gold }, x, y, z, w = 2.6, h = 3.4) {
  box(x, y + h / 2, z, w, h, 0.14, soot)
  for (const s of sides) {
    box(x + s * (w / 2 + 0.14), y + h / 2, z, 0.3, h, 0.45, trim)
    box(x + s * w * 0.36, y + h * 0.48, z + 0.12, w * 0.25, h * 0.96, 0.15, wood)
    for (const f of [0.18, 0.78]) {
      box(x + s * w * 0.36, y + h * f, z + 0.22, w * 0.26, 0.15, 0.08, dark)
      box(x + s * w * 0.3, y + h * f, z + 0.28, 0.1, 0.1, 0.06, gold)
    }
  }
  box(x, y + h + 0.2, z, w + 1, 0.42, 0.64, trim)
}

function jar({ cyl, box, dark }, x, y, z, scale, color, band) {
  const ring = (at, r, h, c, ratio = 1) =>
    cyl(x, y + scale * at, z, scale * r, h * scale, c, 10, ratio)
  ring(0.38, 0.27, 0.76, color, 2)
  ring(0.82, 0.55, 0.14, band)
  ring(1.06, 0.54, 0.36, color, 0.44)
  ring(1.34, 0.24, 0.23, color)
  ring(1.48, 0.32, 0.1, band)
  ring(1.54, 0.22, 0.03, dark)
  for (const s of sides)
    box(x + s * scale * 0.42, y + scale * 1.19, z, 0.12 * scale, 0.58 * scale, 0.14 * scale, color, s * 0.48)
}

function column({ box, cyl, ivory, trim }, x, bottom, z, h, r) {
  box(x, bottom + 0.18, z, 3 * r, 0.36, 3 * r, trim)
  cyl(x, bottom + 0.46, z, 1.3 * r, 0.25, ivory)
  cyl(x, bottom + h / 2, z, r, h - 1, ivory, 12, 0.82)
  cyl(x, bottom + h - 0.55, z, r * 0.88, 0.46, trim, 12, 1.55)
  box(x, bottom + h - 0.17, z, 3 * r, 0.34, 3 * r, ivory)
}

function wheel({ cyl, box, dark, wood, gold }, x, y, z, r) {
  const face = (radius, depth, color, offset) =>
    cyl(x, y, z + offset, radius, depth, color, 16, 1, 0, 0, halfTurn / 2)
  face(r, 0.23, dark, 0)
  face(r * 0.88, 0.1, soot, 0.1)
  for (let i = 0; i < 5; i++)
    box(x, y, z + 0.18, 0.12, r * 1.86, 0.12, wood, i * halfTurn / 5)
  face(r * 0.21, 0.42, gold, 0.18)
}

// Exterior shutters on the north wall, with a sill and a pair of straps.
function shutters({ box, wood, dark, trim }, x, y, z, color = wood) {
  box(x, y, z, 2.12, 2.32, 0.2, dark)
  for (const s of sides) {
    box(x + s * 0.49, y, z - 0.14, 0.91, 2.14, 0.16, color)
    box(x, y + s * 0.64, z - 0.26, 1.96, 0.14, 0.1, dark)
  }
  box(x, y - 1.21, z - 0.18, 2.46, 0.2, 0.58, trim)
}

// A tall weaving house with an open display under the upper gallery.
function weavers(k) {
  const { box, cyl, stone, wine, ivory, wood, dark, gold, red } = k
  box(0, 4.8, -1.8, 24, 9.6, 13.6, stone)
  box(0, 1, -1.8, 24.1, 2, 13.7, wine)
  roof(k, 0, 9.6, -1.8, 26, 15)
  door(k, 0, 0, 5.1, 3, 4)
  box(0, 5, 6.5, 24, 0.4, 3.3, dark)
  for (let i = -5; i <= 5; i++)
    box(i * 2.3, 5.76, 7.94, 0.16, 1.2, 0.16, wood)
  box(0, 6.26, 7.95, 23.4, 0.2, 0.2, wood)
  for (const x of [-9, -4.5, 0, 4.5, 9]) {
    shutters(k, x, 7.25, -8.6, blue)
    shutters(k, x, 3.5, -8.6)
  }
  for (const x of [-11, -4, 4, 11]) {
    box(x, 2.4, 7.7, 0.42, 4.8, 0.42, wood)
    box(x, 0.36, 7.7, 0.76, 0.72, 0.76, stone)
  }
  for (const s of sides) {
    for (const z of [-6, -2, 2]) {
      box(s * 12.04, 7.3, z, 0.15, 2, 1.8, dark)
      box(s * 12.14, 6.25, z, 0.36, 0.24, 2.2, wood)
    }
    const x = s * 7.5
    box(x, 2.3, 5.06, 5.8, 4.6, 0.16, dark)
    for (const a of sides) box(x + a * 2.15, 2, 6.3, 0.22, 4, 0.26, wood)
    box(x, 3.85, 6.3, 4.8, 0.26, 0.3, wood)
    box(x, 2.83, 6.3, 3.9, 1.82, 0.16, s < 0 ? blue : red)
    for (let i = -5; i <= 5; i++) {
      box(x + i * 0.35, 1.38, 6.3, 0.05, 1.1, 0.05, ivory)
      cyl(x + i * 0.35, 0.72, 6.3, 0.14, 0.3, clay, 6, 0.5)
      box(x + i * 0.35, 2.26, 6.41, 0.21, 0.21, 0.07, gold, 0.78)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 4.6
    box(x, 7.25, 5, 2.8, 3.5, 0.2, dark)
    box(x, 5.5, 8.15, 3.7, 1.7, 0.14, i % 2 ? blue : wine)
    for (const s of sides) box(x + s * 1.5, 5.5, 8.24, 0.14, 1.67, 0.08, ivory)
    box(x, 5.5, 8.26, 0.85, 0.85, 0.1, gold, 0.78)
  }
}

function kilns(k) {
  const { box, cyl, rock, brick, wine, dark, stone, wood, gold } = k
  box(0, 0.2, 0, 27, 0.4, 18, dark)
  for (const s of sides) {
    const x = s * 7.3
    const h = s < 0 ? 5 : 3.6
    cyl(x, 0.7, -1, 5.2, 0.6, stone, 16)
    cyl(x, 1 + h / 2, -1, 4.9, h, brick, 16, 0.92)
    for (let i = 0; i < 4; i++)
      cyl(x, 1.2 + i * h / 4, -1, 5 - i * 0.1, 0.18, wine, 16)
    cyl(x, h + 2.4, -1, 4.65, 2.8, clay, 16, 0.38)
    cyl(x, h + 4.6, -1, 1.8, 1.6, brick, 12, 0.82)
    cyl(x, h + 5.5, -1, 1.7, 0.35, dark)
    cyl(x, h + 5.69, -1, 1.34, 0.04, soot)
    for (let j = -3; j <= 3; j++) {
      const a = j * 0.45
      box(x + 4.66 * Math.sin(a), h + 0.68, -1 - 4.66 * Math.cos(a),
        0.48, 0.47, 0.28, soot, 0, -a)
    }
    box(x, 1.45, 3.97, 2.8, 2.1, 0.32, soot)
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.35
      box(x + 1.68 * Math.sin(a), 1.28 + 1.68 * Math.cos(a), 4.15, 0.55, 0.78, 0.7, i ? clay : stone, -a)
      rock(x + i * 0.29, 0.57, 4.24, 0.24, 0.26 + (i % 2) * 0.1, 0.32, i % 2 ? gold : brick)
    }
    box(x, 1, 7.5, 10, 0.24, 1.8, wood)
    for (const a of sides) box(x + a * 4, 0.66, 7.5, 0.46, 0.56, 1.6, wood)
    for (let j = -3; j <= 3; j++)
      jar(k, x + j * 1.35, 1.12, 7.5, j % 2 ? 0.72 : 1, s < 0 ? clay : dark, s < 0 ? wine : clay)
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5 - i; j++)
      cyl((j - 2 + i / 2) * 0.62, 0.71 + i * 0.54, 1, 0.31, 5, wood, 8, 1, 0, 0, halfTurn / 2)
}

function relay(k) {
  const { box, cyl, rock, wood, dark, stone, trim, wine, leaf } = k
  box(0, 3, -3, 30, 6, 12, trim)
  box(0, 0.76, -3, 30.15, 1.52, 12.15, stone)
  for (let i = -3; i < 3; i++) shutters(k, (i + 0.5) * 4.8, 3.92, -9)
  roof(k, 0, 6, -3, 32, 14)
  box(0, 5.4, 5.8, 31, 0.4, 6.6, wood, 0, 0, 0.16)
  for (let i = -3; i <= 3; i++) {
    const x = i * 4.8
    box(x, 2.5, 8.5, 0.46, 5, 0.46, dark)
    box(x, 0.55, 8.5, 0.84, 1.1, 0.84, stone)
    box(x, 4.22, 7.6, 0.28, 2.25, 0.3, wood, 0, 0, -0.82)
  }
  for (let i = -3; i < 3; i++) {
    const x = (i + 0.5) * 4.8
    box(x, 2.3, 3, 4, 4.6, 0.2, soot)
    for (let j = -3; j <= 3; j++) box(x + j * 0.55, 1, 3.3, 0.51, 2, 0.21, wood)
    box(x, 1, 3.49, 4, 0.22, 0.15, dark, 0.4)
    box(x, 0.66, 7.5, 3.6, 1.3, 1.6, i % 2 ? stone : wood)
    box(x, 1.33, 7.5, 3.28, 0.06, 1.3, i % 2 ? blue : dark)
    if (!(i % 2))
      for (let j = -2; j <= 2; j++)
        rock(x + j * 0.56, 1.43, 7.5, 0.52, 0.48, 0.56, j % 2 ? straw : leaf[2])
    cyl(x, 4.98, 9, 0.48, 0.18, wine, 10, 1, 0, 0, halfTurn / 2)
  }
  for (const s of sides) wheel(k, s * 14, 1.22, 8.84, 1.22)
}

function sanctuary(k) {
  const { box, cyl, rock, ivory, stone, trim, wine, gold, wood, dark } = k
  box(0, 1.4, -3, 23, 2.8, 26, trim)
  box(0, 0.32, -3, 24, 0.64, 27, stone)
  box(0, 2.68, -3, 24, 0.44, 27, ivory)
  for (let i = 0; i < 10; i++)
    box(0, 0.145 * (10 - i), 10.8 + i * 0.64, 12, 0.29 * (10 - i), 0.65, stone)
  for (const s of sides) {
    box(s * 6.7, 1.4, 13.6, 1.4, 2.8, 6.5, trim)
    box(s * 6.7, 2.91, 13.6, 1.55, 0.24, 6.6, ivory)
    for (const z of [-13, -8, -3, 2]) column(k, s * 10, 2.9, z, 9, 0.8)
    for (const x of [2, 6, 10]) column(k, s * x, 2.9, 8, 9, 0.8)
    const x = s * 6.7
    // Bronze helmets over the stair cheeks.
    cyl(x, 3.54, 15, 0.74, 1, bronze, 10, 0.9)
    rock(x, 4.03, 15, 0.72, 0.64, 0.72, gold)
    box(x, 4.63, 15, 0.3, 0.53, 1.85, wine)
    box(x, 3.64, 15.65, 1, 0.48, 0.2, dark)
  }
  box(0, 7.4, -6, 16.5, 9, 18, stone)
  box(0, 3.9, -6, 16.6, 2, 18.1, wine)
  for (const x of [-7, -3.5, 0, 3.5, 7]) {
    box(x, 7.4, -15.19, 0.8, 9, 0.46, ivory)
    box(x, 11.57, -15.23, 1.2, 0.66, 0.6, trim)
  }
  for (const s of sides) {
    for (const z of [-10.5, -5.5, -0.5]) {
      box(s * 8.31, 8.2, z, 0.24, 4.7, 2.76, wine)
      box(s * 8.48, 8.2, z, 0.18, 1.52, 1.52, gold, 0, 0, 0.785)
    }
  }
  door(k, 0, 2.9, 3.1, 5, 6.9)
  box(0, 12.18, -3, 23.5, 0.56, 25.5, ivory)
  box(0, 13, -3, 23, 1.1, 25, blue)
  for (let i = -7; i <= 7; i++)
    for (const s of sides)
      box(i * 1.5, 13, -3 + s * 12.56, 0.59, 0.59, 0.16, gold, 0.785)
  box(0, 13.8, -3, 24, 0.55, 26, ivory)
  roof(k, 0, 14.06, -3, 25, 27)
  // Owl in the pediment.
  rock(0, 15.36, 10.07, 1.15, 1.25, 0.38, wood)
  for (const s of sides) {
    rock(s * 0.46, 15.8, 10.43, 0.48, 0.48, 0.14, gold)
    rock(s * 0.46, 15.8, 10.57, 0.21, 0.24, 0.09, dark)
    for (let i = 0; i < 4; i++)
      box(s * (1.65 + i * 0.93), 15.34 - i * 0.17, 9.99, 1.7, 0.48, 0.28, ivory, s * 0.29)
  }
  box(0, 15.22, 10.54, 0.38, 0.38, 0.2, gold, 0.78)
}

function press(k) {
  const { box, cyl, rock, stone, trim, wood, dark, leaf, wine } = k
  box(0, 0.23, 0, 26, 0.46, 18, trim)
  box(0, 3.48, -7, 24, 6.04, 2, stone)
  for (const x of [-9, -3, 3, 9]) shutters(k, x, 4.32, -8, leaf[3])
  for (const s of sides) {
    for (const z of [-4, 1, 6]) {
      box(s * 11.4, 3.48, z, 0.6, 6.04, 0.6, wood)
      box(s * 11.4, 1, z, 1, 1.1, 1, stone)
    }
    box(s * 11.4, 6.25, 0, 0.8, 0.54, 16, dark)
  }
  roof(k, 0, 6.5, 0, 26, 17)
  for (const z of [-4, 1, 6]) {
    box(0, 6.26, z, 23, 0.48, 0.44, wood)
    for (const s of sides) box(s * 10.45, 5.29, z, 0.36, 2.64, 0.38, wood, s * 0.79)
  }
  // Beam press, stacked fibre mats, winding drum and collecting basin.
  box(-3, 0.84, 2, 13, 0.76, 5, stone)
  for (const z of [0.4, 3.6]) {
    box(-8, 3.36, z, 0.8, 4.4, 0.8, dark)
    box(6, 2, z, 0.7, 3.1, 0.7, wood)
  }
  for (let i = 0; i < 6; i++) cyl(-3, 1.39 + i * 0.32, 2, 2, 0.33, i % 2 ? straw : bronze, 16)
  box(-1, 3.63, 2, 16, 0.95, 1.4, wood, -0.06)
  cyl(6, 1.98, 2, 0.57, 4.7, dark, 12, 1, 0, 0, halfTurn / 2)
  for (const s of sides) box(6 + s * 0.38, 2.6, 2, 0.16, 1.85, 0.2, straw)
  wheel(k, 6, 1.98, 4.43, 1.35)
  cyl(-3, 0.9, 6.28, 1.62, 0.88, stone)
  cyl(-3, 1.36, 6.28, 1.37, 0.06, 0xb69b28)
  box(-3, 1.45, 4.96, 0.42, 0.19, 1.46, wood)
  for (let i = 0; i < 6; i++) jar(k, 1 + i * 1.85, 0.46, 7.1, 1.25, clay, wine)
  for (const x of [-9, -7]) {
    cyl(x, 1.05, 6.6, 0.79, 1.18, wood, 10, 1.18)
    for (let j = -2; j <= 2; j++)
      rock(x + j * 0.28, 1.67, 6.6, 0.36, 0.29, 0.55, leaf[j + 2])
  }
}

function tumulus(k) {
  const { box, cyl, rock, shadow, trim, stone, ivory, dark, leaf, gold } = k
  box(0, 0.46, 0, 24, 0.92, 24, shadow)
  box(0, 1.1, 0, 23, 0.5, 23, stone)
  cyl(0, 1.8, 0, 10.9, 0.9, trim, 24)
  cyl(0, 4.95, 0, 10, 5.4, stone, 24)
  cyl(0, 7.74, 0, 10.56, 0.45, shadow, 24)
  cyl(0, 8.16, 0, 10.9, 0.44, ivory, 24)
  cyl(0, 10.01, 0, 10.1, 3.3, k.grow ? 0x94aa62 : leaf[1], 24, 0.38)
  for (let i = 1; i < 24; i++) {
    const a = i * halfTurn / 12
    const x = Math.sin(a), z = Math.cos(a)
    box(x * 10, 4.81, z * 10, 0.48, 5.1, 0.39, trim, 0, a)
    box(x * 10.22, 6.63, z * 10.22, 0.86, 0.86, 0.22, ivory, 0.785, a)
    rock(x * 10.39, 6.63, z * 10.39, 0.28, 0.28, 0.28, bronze)
  }
  for (const s of sides) {
    if (k.grow) k.grow('cypressB', s * 2, 11.4, 0, { s: 1.05, yaw: s })
    else {
      cyl(s * 2, 12.4, 0, 0.26, 2, dark)
      rock(s * 2, 15, 0, 1.26, 3.5, 1.26, leaf[3])
      rock(s * 2, 17, 0, 0.8, 2.7, 0.8, leaf[1])
    }
    jar(k, s * 6, 1.35, 9.8, 1.7, ivory, bronze)
  }
  door(k, 0, 1.35, 10.1, 3, 3.6)
  box(0, 6.47, 10.1, 4.5, 1.65, 0.4, dark)
  for (const x of [-1.32, 0, 1.32]) {
    rock(x, 6.67, 10.4, 0.4, 0.49, 0.36, ivory)
    rock(x, 5.99, 10.4, 0.59, 0.34, 0.31, gold)
  }
  for (let i = 0; i < 4; i++)
    box(0, (4 - i) * 0.17, 11.86 + i * 0.56, 4.7, (4 - i) * 0.34, 0.58, trim)
}

// Smaller stops on the approaches to the six landmarks.
function fountain(k) {
  const { box, cyl, rock, trim, ivory, stone, gold, leaf } = k
  box(0, 0.27, 0, 14, 0.54, 9, trim)
  box(0, 3.44, -2.45, 12, 5.8, 2, stone)
  box(0, 6.53, -2.45, 13, 0.4, 3, ivory)
  for (const s of sides) column(k, 5 * s, 0.54, -0.75, 5.8, 0.52)
  box(0, 1.29, 1.3, 10, 1.5, 5.2, ivory)
  box(0, 2, 1.3, 10.4, 0.26, 5.6, trim)
  box(0, 2.14, 1.3, 9.6, 0.08, 4.86, 0x539b98)
  for (const x of [-3, 0, 3]) {
    box(x, 4.3, -1.39, 2.55, 3.42, 0.24, blue)
    for (let i = 0; i < 8; i++) {
      const a = i * halfTurn / 4
      rock(x + 0.76 * Math.cos(a), 4.45 + 0.76 * Math.sin(a), -1.15, 0.39, 0.39, 0.39, gold)
    }
    rock(x, 4.45, -0.97, 0.73, 0.73, 0.55, bronze)
    for (const s of sides) rock(x + s * 0.27, 4.62, -0.47, 0.12, 0.13, 0.1, ivory)
    cyl(x, 4.11, -0.38, 0.25, 0.72, gold, 10, 1, 0, 0, halfTurn / 2)
    cyl(x, 3.12, 0, 0.1, 1.94, 0x9ddbdd, 6)
    if (k.grow) k.grow('bouquet', x, 6.5, -2, { s: 1.2, yaw: x })
    else for (let i = 0; i < 4; i++) rock(x + i * 0.35 - 0.5, 6.78, -2, 0.56, 0.35, 0.66, leaf[i])
  }
}

function lamps(k) {
  const { box, cyl, rock, stone, wood, dark, wine, gold } = k
  box(0, 2.66, -2, 14, 5.32, 8, stone)
  for (const x of [-4.6, 0, 4.6]) shutters(k, x, 3.1, -6, wine)
  roof(k, 0, 5.32, -2, 15.6, 9, wine)
  door(k, -4.6, 0, 2.04)
  box(2, 2.06, 2, 8.6, 4.12, 0.22, dark)
  for (let i = -4; i <= 4; i++)
    box(1.9 + i * 1.07, 4.32, 4, 1.07, 0.14, 4.8, i % 2 ? wine : stone, 0, 0, 0.22)
  for (const x of [-2.77, 6.57]) box(x, 1.92, 6.11, 0.16, 3.84, 0.16, wood)
  box(2, 0.66, 5, 8, 1.32, 1.7, wood)
  for (let row = 0; row < 3; row++) {
    const z = row ? 2.65 : 5
    const y = 1.4 + row * 0.86
    box(2, y - 0.08, z, 8.4, 0.16, 1.23, clay)
    for (let i = -3; i <= 3; i++) {
      const x = 2 + i * 1.1
      const c = (i + row) % 2 ? bronze : stone
      cyl(x, y + 0.14, z, 0.42, 0.28, c, 10, 0.8)
      cyl(x, y + 0.29, z, 0.15, 0.04, dark, 8)
      box(x, y + 0.15, z + 0.38, 0.23, 0.14, 0.36, c)
      if (!row) rock(x, y + 0.36, z + 0.5, 0.09, 0.24, 0.09, gold)
    }
  }
}

function cartwright(k) {
  const { box, cyl, wood, trim, dark, stone } = k
  box(0, 2.75, -3, 17, 5.5, 7, trim)
  for (const x of [-6, 0, 6]) shutters(k, x, 3.2, -6.5)
  roof(k, 0, 5.5, -3, 19, 8)
  door(k, 0, 0, 0.52, 5, 4.2)
  for (const s of sides) {
    wheel(k, s * 5.86, 2.91, 0.76, 1.76)
    box(s * 6, 0.63, 4, 4, 1.26, 4, stone)
    for (let i = -2; i <= 2; i++)
      cyl(s * 6 + i * 0.74, 1.62, 4, 0.36, 5, wood, 8, 1, 0, 0, halfTurn / 2)
  }
  box(0, 1.56, 4, 6.6, 0.45, 3, dark)
  for (const x of [-3, 0, 3]) box(x, 2.44, 5.43, 0.18, 1.47, 0.19, wood)
  for (let i = 0; i < 3; i++) box(0, 1.96 + i * 0.5, 5.32, 6.6, 0.37, 0.2, wood)
  for (const s of sides) wheel(k, 2.34 * s, 1.35, 5.8, 1.35)
}

function shields(k) {
  const { box, cyl, rock, stone, dark, wood, red, gold, wine } = k
  box(0, 3.4, -1.55, 18, 6.8, 10, stone)
  box(0, 1.2, -1.55, 18.1, 2.4, 10.1, wine)
  for (const x of [-6, -2, 2, 6]) shutters(k, x, 4.28, -6.55, blue)
  roof(k, 0, 6.8, -1.55, 20, 11)
  door(k, 0, 0, 3.6, 3.4, 4.1)
  box(0, 5.55, 3.8, 18, 1.29, 0.55, dark)
  for (let i = -6; i <= 6; i++)
    cyl(i * 1.35, 5.54, 4.15, 0.52, 0.2, i % 2 ? gold : red, 12, 1, 0, 0, halfTurn / 2)
  for (const s of sides) {
    box(s * 5.8, 1.2, 4.62, 5.8, 0.32, 0.4, wood)
    for (const x of [3.2, 8.4]) box(s * x, 0.66, 4.58, 0.28, 1.32, 0.32, dark)
    for (let i = 0; i < 3; i++) {
      const x = s * (3.86 + i * 1.96)
      box(x, 1.62, 5, 1.75, 3.2, 0.42, bronze)
      box(x, 1.62, 5.23, 1.57, 3, 0.09, i === 1 ? blue : red)
      box(x, 1.62, 5.31, 0.16, 3, 0.12, gold)
      for (const a of sides) box(x, 1.62 + a * 0.5, 5.32, 0.94, 0.26, 0.12, stone, a * 0.65)
      rock(x, 1.62, 5.47, 0.46, 0.46, 0.38, gold)
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (7.4 + j * 0.55)
      cyl(x, 2.36, 6.6, 0.1, 4.72, dark, 8)
      cyl(x, 5.14, 6.6, 0.23, 0.86, stone, 6, 0)
    }
  }
}

function granary(k) {
  const { box, cyl, rock, trim, wood, dark, ivory } = k
  for (const x of [-8, -4, 0, 4, 8])
    for (const z of [-5, 0, 5]) {
      cyl(x, 0.8, z, 0.7, 1.6, trim, 8, 0.7)
      cyl(x, 1.73, z, 0.92, 0.28, ivory, 8)
    }
  box(0, 2.06, 0, 18, 0.4, 12, dark)
  box(0, 4.66, -1, 17, 4.8, 9, wood)
  for (let i = 0; i < 7; i++) box(0, 2.5 + i * 0.69, -1, 17.1, 0.45, 9.1, straw)
  roof(k, 0, 7.06, -1, 19, 11)
  door(k, 0, 2.26, 3.65)
  for (let i = 0; i < 8; i++)
    box(0, 0.14 * (8 - i), 6.16 + i * 0.34, 3.4, 0.28 * (8 - i), 0.36, wood)
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const x = s * (3.1 + j * 1.42)
      box(x, 4.66, 3.62, 0.24, 4.8, 0.21, dark)
      rock(x, 3.09, 4.82, 0.76, 0.98, 0.8, j % 2 ? trim : ivory)
      cyl(x, 3.96, 4.82, 0.14, 0.3, wood, 8, 2)
    }
    box(s * 5.39, 4.66, 3.78, 6, 0.22, 0.18, dark, s * 0.73)
  }
}

function stelae(k) {
  const { box, rock, stone, ivory, trim, wine, leaf, dark } = k
  box(0, 0.32, 0, 16, 0.64, 8, trim)
  box(0, 1.54, -2.8, 15, 1.8, 1.5, wine)
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.9
    const h = 6.6 - Math.abs(i) * 1.3
    box(x, 0.64 + h / 2, -1, 2.45, h, 1.6, stone)
    box(x, h + 0.64, -1, 2.8, 0.34, 2, trim)
    box(x, h - 0.72, -0.15, 1.84, 2, 0.22, dark)
    rock(x, h - 0.43, 0.1, 0.53, 0.63, 0.51, ivory)
    rock(x, h - 1.34, 0.1, 0.86, 0.43, 0.46, ivory)
    for (const s of sides) box(x + s * 0.63, h + 1.13, -1, 1.58, 0.26, 2, ivory, -s * 0.46)
    jar(k, x, 0.64, 2, 0.83, wine, clay)
    if (k.grow) k.grow('bouquet', x, 1.95, 2, { s: 0.75, yaw: x })
    else for (let j = -1; j <= 1; j++)
      rock(x + 0.24 * j, 2.15, 2, 0.18, 0.59, 0.2, leaf[j + 1], -j * 0.55)
  }
}

export const lots = [
  {
    id: 'eastweavers', name: 'Oppian Weaving House',
    job: 'I hang the brightest wool over the rail so my sister can spot our house from the Subura.',
    x: 290, z: -50, w: 28, d: 20, draw: weavers,
  },
  {
    id: 'eastlions', name: 'Three Lions Fountain',
    job: 'I fill my dye pots at the middle lion because the other two spit grit after rain.',
    x: 259, z: -44, w: 16, d: 10, draw: fountain,
  },
  {
    id: 'eastkilns', name: 'Esquiline Pottery',
    job: 'I can tell by the colour of the draught hole when the black cups are ready.',
    x: 465, z: -100, w: 28, d: 20, draw: kilns,
  },
  {
    id: 'eastlamps', name: 'Lamp Maker’s Stall',
    job: 'I press a tiny hare into each lamp before the clay dries.',
    x: 498, z: -98, w: 18, d: 14, draw: lamps,
  },
  {
    id: 'eastrelay', name: 'Tiburtine Mule Station',
    job: 'I keep the last stall for the grey mule that brings letters down from Tibur.',
    x: 640, z: -165, w: 34, d: 22, draw: relay,
  },
  {
    id: 'eastcartwright', name: 'Cartwright’s Shed',
    job: 'I have pulled three army nails from the same wheel since dawn.',
    x: 680, z: -168, w: 20, d: 16, draw: cartwright,
  },
  {
    id: 'eastminerva', name: 'Caelian Shrine of Minerva',
    job: 'I polish the owl’s eyes before the first light strikes the temple steps.',
    x: 350, z: 260, w: 28, d: 36, draw: sanctuary,
  },
  {
    id: 'eastshields', name: 'Shield Painter’s House',
    job: 'I paint the same thunderbolt on every shield the gladiators bring back split.',
    x: 388, z: 268, w: 22, d: 16, draw: shields,
  },
  {
    id: 'eastpress', name: 'Eastern Olive Press',
    job: 'I skim the first oil into a little jug for my mother’s winter lamps.',
    x: 630, z: 130, w: 28, d: 20, draw: press,
  },
  {
    id: 'eastgranary', name: 'Raised Grain Store',
    job: 'I dust the steps with flour to see which feet come stealing in the night.',
    x: 594, z: 131, w: 20, d: 20, draw: granary,
  },
  {
    id: 'easttumulus', name: 'Twin Cypress Tomb',
    job: 'I planted those two cypresses when my brothers came home in urns.',
    x: 570, z: 525, w: 26, d: 30, draw: tumulus,
  },
  {
    id: 'eastportraits', name: 'Roadside Family Memorial',
    job: 'I leave fresh branches below the faces my father cut from the pale stone.',
    x: 538, z: 497, w: 18, d: 10, draw: stelae,
  },
].map(settle) // (a trial of a bigger city: extent.js)
