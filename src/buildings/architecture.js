import { shared } from '../landmarks/great.js'
import { draw as games } from '../minigames/games.js'
import { draw as campus } from '../minigames/campus.js'
import { draw as castra } from '../minigames/castra.js'
import { draw as thermae } from '../minigames/thermae.js'
import { PLAN } from '../city/city-plan.js'
import { stands, closed } from '../arena/ludus.js'
function hearth({ box, cyl, statue, red, ivory, brick, gold, wine, trim, wood }, kind, w, d, front) {
  if (front) {
    cyl(0, 7.2, 0, 5.95, 0.59, trim, 24)
    cyl(0, 8.8, 0, 6.23, 2.6, brick, 24, 0.15)
    cyl(0, 10.12, 0, 1, 0.32, gold, 24)
  } else {
    cyl(0, 0, 0, 6, 0.18, ivory, 32)
    cyl(0, 0.093, 0, 4.2, 0.02, wine, 32)
    cyl(0, 0.12, 0, 3.93, 0.02, 0x26787a, 32)
    for (const i of [-1, 1]) {
      statue(3.65 * i, 0.13, -1.1, 3.2, ivory)
      box(3.6 * i, 0.48, 1.2, 1, 0.78, 0.62, wood)
      cyl(3.6 * i, 1.02, 1.2, 0.36, 0.38, gold, 8)
    }
    cyl(0, 0.52, -2.9, 1.36, 0.95, trim, 16)
    cyl(0, 1.07, -2.9, 1.62, 0.44, wood, 16, 1.3)
    for (let j = -3; j <= 3; j++)
      cyl(j * 0.4, 1.85, -2.92, 0.32, 1.6 - Math.abs(j) * 0.25, j % 2 ? gold : 0xf95d1c, 5, 0.08, 0.12 * j)
  }
  for (let j = 1; j < 16; j++) {
    const a = (j * Math.PI) / 8,
      x = 5.37 * Math.sin(a),
      z = 5.37 * Math.cos(a)
    if (z > 1 !== front || (Math.abs(x) < 2.38 && z > 1)) continue
    cyl(x, 3.6, z, 0.33, 7, ivory)
    cyl(x, 6.82, z, 0.45, 0.51, gold)
    cyl(x, 0.44, z, 0.48, 0.82, brick)
    if (z < -1) box(x, 3.47, z, 2.29, 6.9, 0.3, j % 2 ? wine : red, 0, a)
  }
}
const patterns = {
  hearth: [hearth, 12, 12],
  colosseum: [games, 108, 84],
  ludus: [games, 42, 30],
  castrense: [games, 34, 43],
  aurea: [games, 132, 73],
  curia: [curia, 24, 30],
  aemilia: [aemilia, 55, 28.75],
  open: [open, 100, 100],
  palace: [games, 112, 95],
  pantheon: [campus, 43, 50],
  hadrian: [campus, 44, 44],
  mausoleum: [campus, 29, 29],
  theatre: [campus, 49, 39],
  stadium: [campus, 44, 122],
  smallcircus: [campus, 39, 150],
  naumachia: [campus, 69, 80],
  horti: [campus, 80, 55],
  fortress: [castra, 200, 193],
  imperialforum: [castra, 65, 80],
  temple: [castra, 30, 25],
  warehouses: [castra, 35, 198],
  circus: [castra, 289, 57],
  diocletian: [thermae, 145, 158],
  caracalla: [thermae, 154, 155],
  constantine: [thermae, 112, 134],
  trajan: [thermae, 98, 56],
  titus: [thermae, 140, 93],
  bath: [thermae, 40, 70],
}
function court({ box, deco = box, kind: name, cyl, statue, trim, gold, ivory, wood, red, brick }, kind, w, d, front) {
  const ink = 0x166671
  // 21 Dec graphics round (B18, B19): a real portico. Tiled walks on beams round an open court (it was one blank slab
  // over the lot), columns on bases standing between the painted panels, and half-columns on the outside walls.
  const walk = Math.min(5.4, d * 0.3)
  if (front) {
    for (const s of [-1, 1]) {
      const z = s * (d / 2 - walk / 2)
      box(0, 7.32, z, w + 1, 0.3, walk + 1.1, brick, 0, 0, s * 0.09)
      box(0, 6.86, s * (d / 2 - 0.2), w + 0.6, 0.5, 0.7, trim)
      box(0, 6.86, s * (d / 2 - walk), w + 0.6, 0.44, 0.5, trim)
      for (let x = -w / 2 + 1.5; x < w / 2; x += 4) box(x, 6.95, z, 0.3, 0.32, walk, wood)
      if (d > walk * 2 + 4) box(s * (w / 2 - walk / 2), 7.2, 0, walk + 0.6, 0.3, d - walk * 2 + 0.4, brick, -s * 0.09)
    }
    box(0, 6.56, d / 2, w, 0.2, 0.62, gold)
    for (let i = -1; i <= 1; i += 2) statue(i * w * 0.31, 7.5, d * 0.44, 2.45, 0x55806c)
    return
  }
  box(0, 0, 0, w, 0.16, d, trim)
  // The Basilica Julia, until its own model comes: a marble floor in squares, grey and cream, with a yellow band round it.
  if (PLAN && name === 'works') {
    const W = w - 2 * walk - 1, H = d - 2 * walk - 1, n = Math.round(W / 4), m = Math.round(H / 4)
    deco(0, 0.09, 0, W + 1, 0.02, H + 1, 0xd9a54a)
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) deco(((i + 0.5) / n - 0.5) * W, 0.105, ((j + 0.5) / m - 0.5) * H, W / n - 0.08, 0.02, H / m - 0.08, (i + j) % 2 ? 0xb9b4ae : 0xf3e9d8)
  }
  box(0, 3.4, -d / 2, w, 6.8, 0.54, red)
  deco(0, 0.55, -d / 2 - 0.1, w + 0.2, 1.1, 0.6, trim)
  deco(0, 6.4, -d / 2 - 0.12, w + 0.2, 0.36, 0.6, ivory)
  for (let x = -w / 2 + 1.5; x < w / 2; x += 4) {
    box(x, 3.38, -d / 2 + 0.3, 2.58, 4.65, 0.18, gold)
    box(x, 3.38, -d / 2 + 0.46, 2.34, 4.3, 0.17, ink)
    box(x, 3.35, -d / 2 + 0.6, 1, 1, 0.17, ivory, 0.785)
    // Outside: an arcade of half-columns with a dark opening between each pair.
    deco(x, 3.7, -d / 2 - 0.29, 0.62, 5.2, 0.24, ivory)
    if (x + 2 < w / 2 - 0.6) deco(x + 2, 3.2, -d / 2 - 0.29, 1.7, 3.6, 0.06, 0x5c2a22)
    const u = x + (name === 'villa' ? 3 : 2) // (the Muster Line's place by the altar of Mars stays open)
    if (u > w / 2 - 0.8) continue
    for (const i of [-1, 1]) {
      if (Math.abs(u) < 2.6) continue
      cyl(u, 3.41, i * (d / 2 - 1), 0.32, 6.5, ivory)
      box(u, 0.2, i * (d / 2 - 1), 0.9, 0.24, 0.9, trim)
      cyl(u, 0.42, i * (d / 2 - 1), 0.42, 0.2, ivory, 10)
      cyl(u, 6.56, i * (d / 2 - 1), 0.56, 0.34, gold)
      box(u, 0.14, i * d * 0.21, 1.1, 0.04, 1.1, ink, 0, 0.785)
    }
  }
  for (const i of [-1, 1]) {
    box(i * (w / 2 - 0.5), 1.35, 0, 0.95, 2.7, d, red)
    box(i * (w / 2 - 0.5), 2.76, 0, 1.15, 0.16, d + 0.1, ivory)
    for (let z = -d / 2 + 1.2; z < d / 2; z += 4) deco(i * (w / 2 + 0.02), 1.35, z, 0.2, 2.7, 0.5, trim)
    box(i * (w / 2 - 2), 0.64, 0, 1.4, 1, d * 0.68, wood)
    statue(i * (w / 2 - 2), 1.16, 0, 3.75, gold)
  }
}
// A plain stand-in for a landmark of the bigger city that has no model of its own yet: its walls at the plan's size, open
// wherever the plan has a way in (city-plan.js), paved inside, with the temple or hall it is known by as a plain block.
function precinct({ box, kind: id, trim, ivory, brick }, kind, w, d, front) {
  const o = PLAN.landmarks.find((q) => q.id === id),
    c = Math.cos(o.yaw), s = Math.sin(o.yaw),
    tall = Math.min(9, Math.max(4, o.h * 0.5))
  // Each way in, on whichever side it is nearest to: [side, how far along it].
  const ways = o.ways.map(([x, z]) => {
    const u = (x - o.x) * c - (z - o.z) * s, v = (x - o.x) * s + (z - o.z) * c
    const [side] = [['front', d / 2 - v], ['back', v + d / 2], ['right', w / 2 - u], ['left', u + w / 2]].sort((a, b) => a[1] - b[1])[0]
    return [side, side === 'front' || side === 'back' ? u : v]
  })
  // A wall that a finished building beside it already draws for both of them (great.js) is left out here, doors and all.
  const taken = { front: [], back: [], left: [], right: [] }
  for (const q of shared) {
    const at = (e) => { const x = q.x + e * Math.cos(q.yaw) - o.x, z = q.z - e * Math.sin(q.yaw) - o.z; return [x * c - z * s, x * s + z * c] }
    const [a, b] = [at(-q.long / 2), at(q.long / 2)]
    for (const [side, i, edge] of [['front', 1, d / 2], ['back', 1, -d / 2], ['right', 0, w / 2], ['left', 0, -w / 2]])
      if (Math.abs(a[i] - edge) < 1.5 && Math.abs(b[i] - edge) < 1.5) taken[side].push([Math.min(a[1 - i], b[1 - i]), Math.max(a[1 - i], b[1 - i])])
  }
  const wall = (side, long, put) => {
    let from = -long / 2
    const wide = Math.min(6, long * 0.4)
    const gaps = ways.filter((q) => q[0] === side).map((q) => Math.max(-long / 2 + wide / 2 + 0.6, Math.min(long / 2 - wide / 2 - 0.6, q[1]))).map((at) => [at - wide / 2, at + wide / 2])
    for (const [a, b] of [...gaps, ...taken[side]].sort((a, b) => a[0] - b[0]).concat([[Infinity, Infinity]])) {
      const to = Math.min(long / 2, a)
      if (to - from > 0.3) put((from + to) / 2, to - from)
      from = Math.max(from, b)
    }
  }
  if (front) {
    wall('front', w, (u, l) => (box(u, tall / 2, d / 2 - 0.5, l, tall, 1, ivory), box(u, tall + 0.2, d / 2 - 0.5, l + 0.3, 0.4, 1.5, brick)))
    return
  }
  box(0, 0.04, 0, w - 1, 0.08, d - 1, trim)
  wall('back', w, (u, l) => (box(u, tall / 2, -d / 2 + 0.5, l, tall, 1, ivory), box(u, tall + 0.2, -d / 2 + 0.5, l + 0.3, 0.4, 1.5, brick)))
  for (const i of [-1, 1]) wall(i < 0 ? 'left' : 'right', d, (v, l) => (box(i * (w / 2 - 0.5), tall / 2, v, 1, tall, l, ivory), box(i * (w / 2 - 0.5), tall + 0.2, v, 1.5, 0.4, l + 0.3, brick)))
  // The hall stands clear of every way in.
  const a = w * 0.34, b = d * 0.34
  const top = Math.min(o.h, Math.min(a, b) * 1.1)
  if (Math.min(w, d) > 24) box(0, top / 2, 0, a, top, b, ivory), box(0, top + 0.3, 0, a + 1.4, 0.6, b + 1.4, brick)
}
// Stand-ins for the Senate house and the Basilica Aemilia of the bigger city: their models' walls, doors and heights, plain.
// A row of wall from a to b with ways through it: the wall over them too, so a way is a way and not a gap.
const pierced = (box, color, z, thick, tall, a, b, ways, high) => {
  let from = a
  for (const [u, wide] of [...ways, [b + 9, 18]]) {
    const to = Math.min(b, u - wide / 2)
    if (to - from > 0.1) box((from + to) / 2, high / 2, z, to - from, high, thick, color)
    from = u + wide / 2
  }
  box((a + b) / 2, (high + tall) / 2, z, b - a, tall - high, thick, color)
}
const pair = (list) => list.flatMap((u) => [[-u, 2.4], [u, 2.4]])
const inRow = (list) => list.sort((p, q) => p[0] - q[0])
function aemilia({ box, cyl, trim, ivory, stone, brick, wood }, kind, w, d, front) {
  const arches = inRow([[0, 4.06], ...pair([4.17, 7.51, 10.86, 14.2, 17.54, 20.89, 24.23])])
  if (front) {
    pierced(box, ivory, 12.55, 1.1, 6.6, -26.4, 26.4, arches, 4.95)
    for (const [u, wide] of arches) if (u) box(u - Math.sign(u) * (wide / 2 + 0.47), 3.3, 13.2, 0.5, 6.4, 0.3, trim)
    pierced(box, ivory, 4.25, 0.7, 11.6, -26.4, 26.4, inRow([[0, 4], ...pair([17.54])]), 4.4)
    box(0, 6.75, 8.8, 52.8, 0.4, 8.6, trim) // the open terrace over the walk, with its railing
    box(0, 7.86, 12.8, 52.8, 0.18, 0.4, ivory)
    for (let u = -26; u <= 26; u += 2) box(u, 7.4, 12.8, 0.3, 0.8, 0.3, ivory)
    // The hall behind: lower roofs along both sides, the high middle with its row of windows between them.
    for (const s of [-1, 1]) {
      box(0, 12.4, -3.4 + s * 6.6, 53.4, 0.4, 5, brick, 0, 0, s * 0.24)
      box(0, 13.9, -3.4 + s * 4.6, 51.6, 2.8, 0.5, ivory)
      for (let u = -22.8; u <= 22.8; u += 5.7) box(u, 13.9, -3.4 + s * 4.9, 2.4, 1.7, 0.1, wood)
      box(0, 16.1, -3.4 + s * 2.4, 53, 0.4, 5.2, brick, 0, 0, s * 0.36)
    }
    return
  }
  box(0, 0.04, -0.2, 52.8, 0.08, 26.6, trim)
  pierced(box, ivory, -13.15, 0.7, 11.6, -26.4, 26.4, pair([17.54]), 4.2)
  for (const s of [-1, 1]) {
    box(s * 26.05, 5.8, -4.4, 0.7, 11.6, 18, ivory)
    box(s * 26.05, 3.3, 6.8, 0.7, 6.6, 4.7, ivory)
    box(s * 26.05, 5.4, 10.9, 0.7, 2.4, 3.5, ivory)
    for (const z of [-7.6, 0.8]) box(0, 7.3, z, 51, 0.7, 0.9, stone)
    box(s * 26.05, 13.6, -3.4, 0.6, 4, 9, ivory)
  }
  for (const z of [-7.6, 0.8]) for (let u = -23.4; u <= 23.4; u += 5.2) cyl(u, 3.5, z, 0.45, 7, stone)
  for (let u = -22; u <= 22; u += 4.88) if (Math.abs(u) > 2.6 && Math.abs(Math.abs(u) - 17.54) > 2) box(u, 0.7, 6.2, 2.2, 1.3, 0.8, wood)
}
function curia({ box, cyl, trim, ivory, stone, brick, wine, wood }, kind, w, d, front) {
  if (front) {
    pierced(box, ivory, 10.2, 1.2, 19.4, -10.2, 10.2, [[0, 3.6]], 5.9)
    for (const u of [-7.5, -2.6, 2.6, 7.5]) cyl(u, 4, 12.85, 0.5, 8, stone)
    box(0, 8.3, 12.2, 17.2, 0.6, 2.8, trim)
    box(0, 9.1, 12.2, 17.8, 0.4, 3.2, brick, 0, 0, 0.16)
    for (const s of [-1, 1]) box(s * 5.2, 21.9, -2.1, 11.7, 0.5, 27.4, brick, -s * 0.42)
    for (let i = 0; i < 5; i++) box(0, 19.8 + i * 0.86, 10.2, 18.6 - i * 4, 0.9, 0.9, ivory)
    for (const u of [-5.8, 0, 5.8]) box(u, 13.6, 10.85, 2.4, 4.2, 0.14, wood)
    return
  }
  box(0, 0.04, -0.2, 20.4, 0.08, 29.6, trim)
  box(0, 9.7, -14.5, 20.4, 19.4, 1, ivory)
  for (let i = 0; i < 5; i++) box(0, 19.8 + i * 0.86, -14.5, 18.6 - i * 4, 0.9, 0.9, ivory)
  for (const s of [-1, 1]) {
    box(s * 9.5, 9.7, -2.1, 1.4, 19.4, 25.8, ivory)
    for (const z of [-14, 9.8]) box(s * 11, 9.7, z, 2, 19.4, 2, ivory)
    for (const u of [0, 1, 2]) box(s * (3.72 + u * 2.03), 0.5 + u * 0.15, -0.9, 2.03, 1 + u * 0.3, 16.2, u % 2 ? stone : wine)
  }
  box(0, 0.26, -11.9, 6, 0.52, 4.2, stone)
}
function open() {} // a place with nothing built on it: only its name, its plot and level ground
export const pattern = (o) => (o.style === 'precinct' ? [precinct, o.w, o.d] : patterns[o.style] || [court, o.w, o.d])
export function local(o, x, z) {
  const c = Math.cos(o.yaw),
    s = Math.sin(o.yaw)
  return [(x - o.x) * c - (z - o.z) * s, (x - o.x) * s + (z - o.z) * c]
}
export function globalPoint(o, u, v) {
  const c = Math.cos(o.yaw),
    s = Math.sin(o.yaw)
  return { x: Math.round(o.x + u * c + v * s), z: Math.round(o.z - u * s + v * c) }
}
export function shapeOf(o) {
  const [draw, w, d] = pattern(o)
  // Rasterise the same geometry the player sees. Both sides of an
  // entrance, interior colonnades and furniture contribute footprints.
  // The rotated lot is a broad phase only, never an invisible perimeter.
  const sx = o.w / w,
    sz = o.d / d
  const sy = Math.min(1.22, Math.max(0.77, Math.sqrt(sx * sz)))
  const size = Math.ceil(Math.hypot(o.w, o.d) / 2 + 1),
    width = 2 * size + 1
  const grid = new Uint8Array(width * width)
  const cos = Math.cos(o.yaw),
    sin = Math.sin(o.yaw)
  const index = (x, z) => x + size + (z + size) * width
  const skip = () => {}
  function footprint(u, v, a, b, angle = 0, round = false) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    // Orient in the architect's coordinates first. The lot's anisotropic
    // scale and global yaw are applied after that, just as in the renderer.
    const ux = (c * cos) / sx - (s * sin) / sz,
      uz = (-c * sin) / sx - (s * cos) / sz
    const vx = (s * cos) / sx + (c * sin) / sz,
      vz = (-s * sin) / sx + (c * cos) / sz
    const pu = a + 0.42 * Math.hypot(ux, uz),
      pv = b + 0.42 * Math.hypot(vx, vz)
    const X = u * sx * cos + v * sz * sin,
      Z = -u * sx * sin + v * sz * cos
    const dx = pu * Math.abs(c * sx * cos - s * sz * sin) + pv * Math.abs(s * sx * cos + c * sz * sin)
    const dz = pu * Math.abs(c * sx * sin + s * sz * cos) + pv * Math.abs(c * sz * cos - s * sx * sin)
    for (let x = Math.max(-size, Math.ceil(X - dx)); x <= Math.min(size, X + dx); x++)
      for (let z = Math.max(-size, Math.ceil(Z - dz)); z <= Math.min(size, Z + dz); z++) {
        const A = ((x - X) * ux + (z - Z) * uz) / pu
        const B = ((x - X) * vx + (z - Z) * vz) / pv
        if (round ? A * A + B * B <= 1 : Math.abs(A) <= 1 && Math.abs(B) <= 1) grid[index(x, z)] = 1
      }
  }
  const intersects = (y, h) => (y - h * 0.5) * sy < 2.08 && (y + h * 0.5) * sy > 0.37
  function box(x, y, z, a, h, b, color, roll = 0, angle = 0) {
    if (intersects(y, h)) footprint(x, z, a / 2, b / 2, angle)
  }
  function cyl(x, y, z, r, h, color, n, ratio = 1, roll = 0, angle = 0, pitch = 0) {
    if (intersects(y, h)) {
      if (pitch) footprint(x, z, r, h / 2, angle)
      else footprint(x, z, r, r, 0, true)
    }
  }
  const kit = {
    box,
    kind: o.kind ?? o.id,
    deco: skip, // ornament that takes no walking room
    cyl,
    statue: (x, y, z, h) => {
      if (y * sy < 2.08) footprint(x, z, 0.18 * h, 0.18 * h)
    },
    rock: skip,
    leaf: [1, 2, 3, 4],
    block: skip,
    wedge: skip,
  }
  for (const front of [false, true]) draw(kit, o.style, w, d, front)
  return (x, z) => {
    const dx = Math.round(x - o.x),
      dz = Math.round(z - o.z)
    if (Math.abs(dx) > size || Math.abs(dz) > size) return false
    const own = stands(o) ? closed(...local(o, x, z)) : null // (the outer walls are the old drawing's)
    if (own !== null) return own
    if (grid[index(dx, dz)]) return true
    if (o.style === 'colosseum' || o.style === 'castrense') {
      const [a, b] = local(o, x, z)
      const arena = o.style === 'colosseum'
      const u = a / sx,
        v = b / sz
      if (Math.abs(u) < 2.14 && v > 0) return false
      const sand = Math.hypot(u / (arena ? 25.75 : 8.17), v / (arena ? 17.73 : 12.62))
      return sand >= 1 && Math.hypot((2 * u) / w, (2 * v) / d) <= 1.01
    }
    return false
  }
}
