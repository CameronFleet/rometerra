// Round 14: Roman paving for the named streets (viae.js). Polygonal lava
// blocks (silex) on a crowned roadway, kerbstones (margines), raised town
// footways (crepidines) of slabs, gravel verges outside town, wheel ruts,
// drain grates, stepping stones, milestones and painted street-name boards.
// Built once into a few meshes per 256 m tile so the camera culls by tile;
// the stone detail is in mipmapped textures, so it fades out cleanly with
// distance instead of costing triangles.
import * as T from 'three'
import { Corners } from '../city/corners.js'
import { Loose, giveBack } from '../graphics/loose.js'
import { junctions, padAt } from '../map/junctions.js'
import { stairs, pointOn, cornerOn, onStair, WALL } from './stairs.js'
import { footBeside } from './land.js'
import { viae, byKey, HEIGHT, crossings, milestones, boards, roadwayAt, above, nearOther, rank, hidden, laidRoadwayAt } from '../map/viae.js'
import { walkable } from '../city/world.js'
const open = (x, z) => walkable(Math.round(x), Math.round(z))
import { water, near, onBridge, elevation } from '../map/geography.js'
import { PLAN, onSquare } from '../city/city-plan.js'
import { unturned } from '../city/city-turn.js'
import { strays, drape } from './drape.js'
import { Laying, drain } from '../city/laying.js'
import { sight } from '../graphics/detail.js'
import { streaming } from '../streaming/stream-plan.js'
import { walls as terraceWalls, byWall } from './retaining.js'
import { greats } from '../landmarks/great.js'
// A great building has a floor of its own; a street runs on through an arch.
const floored = greats.filter((o) => !o.arch)
const ownFloor = (x, z) => {
  for (let i = 0; i < floored.length; i++) { // (asked for every piece of street: nothing is made here, not even a pair)
    const o = floored[i], u = (x - o.x) * o.c - (z - o.z) * o.s, v = (x - o.x) * o.s + (z - o.z) * o.c // (great.js within)
    if (o.lot ? o.lot(u, v, 0) : o.round ? Math.hypot(u / o.plot[0], v / o.plot[1]) < 1 : Math.abs(u) < o.plot[0] && Math.abs(v - (o.mid || 0)) < o.plot[1]) return true
  }
  return false
}
import { SPAN, isleAt } from './landscape.js'
import { atOnce } from '../streaming/turns.js'
// Over the river (or on a bridge deck, which draws its own planks) no paving is laid; on the bank it is, right up
// to the deck (round 3: approaches stopped short of their bridge).
// 21 Dec (A8): the deck now covers only the water, so the street runs on over the banks (and the island) to meet it.
// The same to the centimetre beside a terrace wall, whose closed cells are whole metres: is a strip `w` wide free from the
// street's middle (x, z) towards (nx, nz)?
const clear = (x, z, nx, nz, w) => {
  const X = x + nx * (w - 0.2), Z = z + nz * (w - 0.2)
  let by = false
  for (const q of wallsNear(X, Z)) {
    const o = byWall(q, X + nx * 0.42, Z + nz * 0.42)
    if (o && o.back > -0.02 && o.back < 1.9) return false
    if (o) by = true
  }
  return open(X, Z) || (by && Math.abs(elevation(X, Z) - elevation(x, z)) < 0.4)
}
// The stretches of terrace wall within four metres, by 16 m square.
let bySquare = null
const none = [],
  wallsNear = (x, z) => {
    if (!bySquare) {
      bySquare = new Map()
      for (const o of terraceWalls) for (const q of o.segs) {
        const X = q.x + q.dx * q.l, Z = q.z + q.dz * q.l
        for (let a = Math.floor((Math.min(q.x, X) - 4) / 16); a <= (Math.max(q.x, X) + 4) / 16; a++)
          for (let b = Math.floor((Math.min(q.z, Z) - 4) / 16); b <= (Math.max(q.z, Z) + 4) / 16; b++) { const k = a * 4096 + b; bySquare.has(k) ? bySquare.get(k).push(q) : bySquare.set(k, [q]) }
      }
    }
    return bySquare.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)) || none
  }
const wet = (x, z) => (onBridge(x, z, 0.3) && near(water, x, z, SPAN) && isleAt(x, z) > 0.96) || (near(water, x, z, 18) && !open(x, z))

let seed = 1409
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296

// Polygonal paving: jittered-grid Voronoi cells, each a basalt block with its
// own tone, light earth in the joints and a normal map from the same field.
// The height at which one street's paving goes on under another's: well below it, or the two flicker as the camera moves.
// (Where the ground has flags of its own, the Forum's (art.js, 4 cm) or a square's, it lies just over them.)
const LOW = 0.012, FLAGS = 0.052
const under0 = (x, z) => {
  if (!PLAN) return LOW
  const [u, v] = unturned(x, z)
  return (u > -124 && u < 132 && v > -177 && v < 219) || onSquare(x, z, 1) ? FLAGS : LOW
}
export const basalt = (...a) => atOnce(basaltSteps(...a))
export function* basaltSteps(size = 512, cells = 7) {
  const pts = []
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++)
      pts.push([(i + 0.15 + rand() * 0.7) / cells, (j + 0.15 + rand() * 0.7) / cells, rand()])
  const tones = pts.map((q) => q[2])
  const colour = document.createElement('canvas'),
    normal = document.createElement('canvas')
  colour.width = colour.height = normal.width = normal.height = size
  const cimg = colour.getContext('2d').createImageData(size, size),
    nimg = normal.getContext('2d').createImageData(size, size)
  const height = new Float32Array(size * size)
  for (let y = 0; y < size; y++) {
    if (y % 64 === 63) yield 'pause'
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size
      let d1 = 9,
        d2 = 9,
        k = 0
      // Only the 3x3 jittered cells around this pixel can be nearest.
      const ci = Math.floor(u * cells),
        cj = Math.floor(v * cells)
      for (let m = 0; m < 9; m++) {
        const n = (((cj + Math.floor(m / 3) - 1 + cells) % cells) * cells + ((ci + (m % 3) - 1 + cells) % cells))
        // Wrap so the texture tiles.
        let dx = Math.abs(u - pts[n][0]),
          dy = Math.abs(v - pts[n][1])
        dx = Math.min(dx, 1 - dx)
        dy = Math.min(dy, 1 - dy)
        const d = dx * dx + dy * dy
        if (d < d1) {
          d2 = d1
          d1 = d
          k = n
        } else if (d < d2) d2 = d
      }
      const edge = (Math.sqrt(d2) - Math.sqrt(d1)) * cells // 0 on a joint
      const joint = Math.min(1, edge / 0.09)
      const dome = Math.max(0, 1 - Math.sqrt(d1) * cells * 0.9)
      const grain = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1
      height[y * size + x] = joint * (0.55 + 0.45 * dome)
      const t = tones[k]
      const i = (y * size + x) * 4
      // Blue-grey lava, polished paler on the crown of each block.
      const base = [78 + t * 26, 80 + t * 24, 86 + t * 22]
      const shine = 1 + dome * 0.16 + Math.abs(grain) * 0.06
      const jointCol = [168, 146, 112]
      for (let c = 0; c < 3; c++) cimg.data[i + c] = jointCol[c] + (base[c] * shine - jointCol[c]) * joint
      cimg.data[i + 3] = 255
    }
  }
  for (let y = 0; y < size; y++) {
    if (y % 64 === 0) yield 'pause'
    for (let x = 0; x < size; x++) {
      const h = (a, b) => height[((b + size) % size) * size + ((a + size) % size)]
      const nx = (h(x - 1, y) - h(x + 1, y)) * 3.2,
        ny = (h(x, y - 1) - h(x, y + 1)) * 3.2
      const l = Math.hypot(nx, ny, 1)
      const i = (y * size + x) * 4
      nimg.data[i] = (nx / l) * 127 + 128
      nimg.data[i + 1] = (ny / l) * 127 + 128
      nimg.data[i + 2] = (1 / l) * 127 + 128
      nimg.data[i + 3] = 255
    }
  }
  colour.getContext('2d').putImageData(cimg, 0, 0)
  normal.getContext('2d').putImageData(nimg, 0, 0)
  return [colour, normal]
}
// Footway slabs: travertine and tufa rectangles in running bond.
function slabs(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#b59a76'
  g.fillRect(0, 0, size, size)
  const rows = 4
  for (let r = 0; r < rows; r++) {
    let x = r % 2 ? -size / 6 : 0
    while (x < size) {
      const w = size / 3 + (rand() - 0.5) * 30
      const tone = 200 + rand() * 30
      g.fillStyle = `rgb(${tone},${tone * 0.9},${tone * 0.74})`
      g.fillRect(x + 2, (r * size) / rows + 2, w - 4, size / rows - 4)
      x += w
    }
  }
  return c
}
function texture(canvas, repeat = true, colour = true) {
  const t = new T.CanvasTexture(canvas)
  if (colour) t.colorSpace = T.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
// Painted name on a whitewashed board, like the notices on Pompeii's walls.
const boardMats = new Map()
function boardMaterial(text) {
  if (!boardMats.has(text)) {
    const c = document.createElement('canvas')
    c.width = 384
    c.height = 88
    const g = c.getContext('2d')
    g.fillStyle = '#efe3c8'
    g.fillRect(0, 0, 384, 88)
    g.strokeStyle = '#8f3b25'
    g.lineWidth = 4
    g.strokeRect(6, 6, 372, 76)
    g.fillStyle = '#9b2a1c'
    g.font = 'bold 44px Georgia, serif'
    g.textAlign = 'center'
    g.fillText(text.toUpperCase(), 192, 60, 356)
    boardMats.set(text, new T.MeshBasicMaterial({ map: texture(c, false), fog: true }))
  }
  return boardMats.get(text)
}

// (None across a terrace wall, or down a bank: there the house stands above or below its street.)
const levelFront = ({ x, z, yaw, w, from, to }) => {
  const c = Math.cos(yaw), s = Math.sin(yaw), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]
  const up = (u, v) => elevation(x + u * c + v * s, z - u * s + v * c)
  for (let k = -0.5; k <= 0.5; k += 0.25) if (Math.abs(up(k * w, from) - up(k * w, to)) > 0.35 * (to - from)) return false
  let spots = null // (made only beside a wall)
  const near = () => (spots ??= [-0.5, -0.25, 0, 0.25, 0.5].flatMap((k) => [at(k * w, from), at(k * w, (from + to) / 2), at(k * w, to)]))
  return !terraceWalls.some((o) => o.segs.some((q) => Math.abs(q.x - x) < q.l + 20 && Math.abs(q.z - z) < q.l + 20 && near().some(([a, b]) => { const n = byWall(q, a, b); return n && n.back > -0.6 && n.back < 3.6 })))
}
// Each has its number (n), by which it lies a little higher or lower than its neighbours; a house that is left out keeps its own.
export const frontsOf = (homes) => atOnce(frontSteps(homes))
export function* frontSteps(homes) {
  const all = [...homes]
  for (const h of [...(homes.leftOut || [])].reverse()) all.splice(h.before, 0, h)
  const out = []
  let n = 0
  for (const f of stripsOf(all)) {
    if (n % 100 === 99) yield 'pause'
    if (levelFront(f)) out.push({ ...f, n: n++ })
  }
  return out.filter((f) => !f.gone)
}
const stripsOf = (homes) => homes.filter((h) => h.of.plot).map((h) => ({ gone: h.of.plot.gone, x: h.x, z: h.z, yaw: h.yaw, w: h.w + 0.8, from: h.front - 0.3, to: h.d / 2 + (h.shop || h.of.plot.street ? 1.15 : 0.75) }))
// Where the ground falls away beside a house, a base of masonry under its walls, down into the ground: [{ x, z, floor,
// sides: [[from, to] ...] }], each place as [x, z, height of the ground there].
const BASE = 0.06 // metres: less of a gap than this is not seen
export const basesOf = (homes) => atOnce(baseSteps(homes))
export function* baseSteps(homes) {
  const out = []
  let n = 0
  for (const h of homes) if (h.of.plot) {
    if (++n % 300 === 0) yield 'pause'
    out.push(...baseOf(h))
  }
  return out
}
const baseOf = (h) => {
  const c = Math.cos(h.yaw), s = Math.sin(h.yaw), floor = elevation(h.x, h.z)
  let u0 = 0, u1 = 0, v0 = 0
  const v1 = h.front + 0.05
  for (const b of h.boxes) for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) {
    const a = b.x + i * b.w * c + j * b.d * s - h.x, e = b.z - i * b.w * s + j * b.d * c - h.z, u = a * c - e * s, v = a * s + e * c
    u0 = Math.min(u0, u - 0.05), u1 = Math.max(u1, u + 0.05), v0 = Math.min(v0, v - 0.05)
  }
  const sides = []
  for (const [a, b] of [[[u0, v1], [u1, v1]], [[u1, v1], [u1, v0]], [[u1, v0], [u0, v0]], [[u0, v0], [u0, v1]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.5), X = (t) => h.x + (a[0] + (b[0] - a[0]) * t) * c + (a[1] + (b[1] - a[1]) * t) * s, Z = (t) => h.z - (a[0] + (b[0] - a[0]) * t) * s + (a[1] + (b[1] - a[1]) * t) * c, high = (t) => elevation(X(t), Z(t)), low = (t) => [X(t), Z(t), high(t)]
    for (let i = 0; i < n; i++) if (Math.min(high(i / n), high((i + 1) / n), high((i + 0.5) / n)) < floor - BASE) sides.push([low(i / n), low((i + 1) / n)]) // (few of them do)
  }
  return sides.length ? [{ of: h, x: h.x, z: h.z, floor, sides }] : []
}
// Four upright planes round a shop, facing out: what is behind all of them is inside it.
export function holePlanes(shop, planes) {
  const { x, z, w, d, yaw = 0 } = shop, c = Math.cos(yaw), s = Math.sin(yaw)
  ;[[1, 0, w], [-1, 0, w], [0, 1, d], [0, -1, d]].forEach(([u, v, size], i) => {
    planes[i].normal.set(u * c + v * s, 0, -u * s + v * c)
    planes[i].constant = -(planes[i].normal.x * x + planes[i].normal.z * z) - size / 2
  })
  return planes
}
// On the bigger map the paving is laid a square of 256 m at a time (SQUARE): those in sight at once, the next ones a little
// every frame, and far ones are taken up again (laying.js). A piece belongs to the square its middle is in. whole: all at once.
const SQUARE = 256 // metres: a square's side (how far off its edge is still seen: detail.js `paving`)
const keyOf = (x, z) => Math.floor(x / SQUARE) * 65536 + Math.floor(z / SQUARE)
// fronts: houses that stand a little back from the footway: [{ x, z, yaw, w, from, to }], the strip before each from its
// wall to the footway's edge, in metres from its middle.
export const paving = (...a) => atOnce(pavingSteps(...a))
export function* pavingSteps(scene, { anisotropy = 4, fronts = [], bases = [], whole = !PLAN } = {}) {
  const [bc, bn] = yield* basaltSteps()
  yield 'pause'
  const stoneMap = texture(bc),
    stoneNormal = texture(bn, true, false)
  stoneMap.anisotropy = stoneNormal.anisotropy = anisotropy
  // Round 14 fix (shimmer): the paving lies a few millimetres to centimetres
  // over other flat ground (the Forum's flags, plazas, the wall strip), so it
  // also carries a polygon offset: when depths are that close it wins,
  // steadily, instead of the two flickering. The ruts sit on top of that.
  // (The slope term is only used pulled far out: closer in it would also
  // pull the road over the path dots and markers lying on it.)
  const ahead = { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 }
  yield 'pause'
  const lava = new T.MeshStandardMaterial({ map: stoneMap, normalMap: stoneNormal, normalScale: new T.Vector2(0.9, 0.9), roughness: 0.88, side: T.DoubleSide, ...ahead })
  yield 'pause'
  const slabMat = new T.MeshStandardMaterial({ map: texture(slabs()), roughness: 1, side: T.DoubleSide, ...ahead })
  yield 'pause'
  const plain = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide, ...ahead })
  const rutMat = new T.MeshBasicMaterial({ color: 0x2a1d17, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -10 })
  const tiles = new Map()
  let tick = 0
  let pin = null // (a stair goes into one square whole)
  const tile = (x, z) => {
    if (pin) return pin
    const k = keyOf(x, z)
    if (!tiles.has(k)) tiles.set(k, { cx: (Math.floor(x / SQUARE) + 0.5) * SQUARE, cz: (Math.floor(z / SQUARE) + 0.5) * SQUARE, meshes: [], lava: new Loose(), slab: new Loose(), plain: new Loose(), step: new Loose(), rut: new Loose() })
    return tiles.get(k)
  }
  const col = new T.Color()
  // A quad from four [x, y, z] corners (counter-clockwise from above).
  function quad(buf, a, b, c, d, uvs, colour) {
    buf.quad(a, b, c, d, uvs, colour ? col.set(colour) : null)
  }
  const SCALE = 3.4 // metres of road per texture repeat
  // The segment of another street that continues this one at its start or end (same point, heading within
  // about 45 degrees), oriented to run on from it; else null.
  yield 'pause'
  const tipsOf = viae.map((w) => {
    const L = w.drawn || w.segs
    return { w, first: L[0], last: L.at(-1) }
  })
  const flip = (s) => ({ x: s.X, z: s.Z, X: s.x, Z: s.z, l: s.l, dx: -s.dx, dz: -s.dz })
  const onward = { start: new Map(), end: new Map() } // (worked out once for each street's end: it was asked again for every square)
  function carried(v, q, which) {
    const known = onward[which]
    if (!known.has(q)) known.set(q, carriedOn(v, q, which))
    return known.get(q)
  }
  function carriedOn(v, q, which) {
    const px = which === 'start' ? q.x : q.X,
      pz = which === 'start' ? q.z : q.Z
    for (const { w, first, last } of tipsOf) {
      if (w === v || w.carriage !== v.carriage) continue
      for (const [s, end] of [[first, 'start'], [last, 'end']]) {
        const sx = end === 'start' ? s.x : s.X,
          sz = end === 'start' ? s.z : s.Z
        if (Math.hypot(sx - px, sz - pz) > 0.05) continue
        // Orient so that it runs into (start) or out of (end) this street's segment.
        let o = which === 'start' ? (end === 'end' ? s : flip(s)) : end === 'start' ? s : flip(s)
        if (o.dx * q.dx + o.dz * q.dz < 0.7) continue
        return o
      }
    }
    return null
  }
  // A stair (stairs.js): level treads, upright risers, a wall down each side. The shader lifts every corner by the ground
  // under it, so each is set that much lower here.
  function stair(o) {
    const at = (s, off, y) => { const q = pointOn(o, s), x = q.x - q.dz * off, z = q.z + q.dx * off; return [x, y - elevation(x, z), z] }
    const W = o.half, out = W + WALL
    let last = null
    const kit = (s) => o.runs.some((r) => r.kit && s > r.s0 && s < r.s1)
    // A landing on which it turns: two pieces and two lengths of wall each side, meeting on the slant.
    for (const { s0, s1, y0, bend } of o.runs) if (bend) {
      const buf = tile(...at(s0, 0, 0).filter((_, i) => i !== 1)).step
      const on = (s, off, y) => { if (s !== bend) return at(s === s1 ? s - 1e-4 : s, off, y); const { x, z } = cornerOn(o, s, off); return [x, y - elevation(x, z), z] }
      for (const [a, b] of [[s0, bend], [bend, s1]]) {
        for (let k = 0; k < 4; k++) { const p = W * (k / 2 - 1), q = p + W / 2; quad(buf, on(a, q, y0), on(b, q, y0), on(b, p, y0), on(a, p, y0), null, (k + (a === bend)) % 2 ? 0xd3c5a6 : 0xcfc09f) }
        for (const side of [-1, 1]) {
          const u = side * W, v = side * out, h = y0 + 0.42
          quad(buf, on(a, u, h), on(b, u, h), on(b, v, h), on(a, v, h), null, 0xe2d6bb)
          quad(buf, on(a, u, y0 - 0.1), on(b, u, y0 - 0.1), on(b, u, h), on(a, u, h), null, 0xc2b18e)
          // (its outer face goes down to the ground beside it, in courses)
          const low = Math.min(...[a, b].flatMap((s) => [0.4, 2.4].map((more) => { const p = on(s, side * (out + more), 0); return elevation(p[0], p[2]) }))) - 0.5, H = 1.3
          for (let row = Math.floor(low / H); row * H < h; row++) quad(buf, on(a, v, Math.min(h, row * H)), on(b, v, Math.min(h, row * H)), on(b, v, Math.min(h, (row + 1) * H)), on(a, v, Math.min(h, (row + 1) * H)), null, [0xb39a6d, 0xa98f63, 0xbaa277][((a === bend) + row * 2 + 300) % 3])
        }
      }
    }
    o.steps.forEach(({ s0, s1, y, bend }, n) => {
      if (bend) return void (last = y)
      if (kit((s0 + s1) / 2)) return void (last = y) // (hill-kit.js)
      const buf = tile(...at(s0, 0, 0).filter((_, i) => i !== 1)).step
      // (A hair short of its end, so that at a bend each piece keeps its own direction.)
      const b = s1 - 1e-4, flat = s1 - s0 > 0.9
      const cuts = Math.max(1, Math.ceil((s1 - s0) / 1.4))
      for (let k = 0; k < cuts; k++) {
        const c0 = s0 + ((b - s0) * k) / cuts, c1 = s0 + ((b - s0) * (k + 1)) / cuts
        quad(buf, at(c0, W, y), at(c1, W, y), at(c1, -W, y), at(c0, -W, y), null, flat ? 0xd3c5a6 : n % 2 ? 0xd9ccaf : 0xcfc09f)
      }
      if (last !== null && Math.abs(last - y) > 0.005) quad(buf, at(s0, -W, last), at(s0, W, last), at(s0, W, y), at(s0, -W, y), null, 0xa08c69)
      last = y
    })
    // A level place at its foot and head, as wide as the stair.
    for (const [s, dir] of [[0, -1], [o.len - 1e-4, 1]]) {
      const q = pointOn(o, s), y = o.runs.at(s ? -1 : 0)[s ? 'y1' : 'y0'] + 0.028, buf = tile(q.x, q.z).step, turn = Math.atan2(q.dz * dir, q.dx * dir)
      // (On the bigger map there is always one: it lies just under a street that ends there.)
      if (!PLAN && viae.some((v) => v !== o.via && !v.stairs && v.segs.some((r) => { const t = (q.x - r.x) * r.dx + (q.z - r.z) * r.dz; return t > -1 && t < r.l + 1 && Math.abs((q.x - r.x) * -r.dz + (q.z - r.z) * r.dx) < v.half }))) continue
      const P = (along, off) => { const x = q.x + Math.cos(turn) * along - Math.sin(turn) * off, z = q.z + Math.sin(turn) * along + Math.cos(turn) * off; return [x, y - elevation(x, z), z] }
      for (let k = 0; k < 4; k++) { const a = o.half * (k / 2 - 1), b = a + o.half / 2; for (const d of [0, 1]) quad(buf, P(d, b), P(d + 1, b), P(d + 1, a), P(d, a), null, (k + d) % 2 ? 0xbda67c : 0xc4ad84) }
      // And a threshold of stone over the end of the street, which else would dip under the first step with a ragged edge.
      if (PLAN) {
        const T1 = (along, off, up) => { const [x, , z] = P(along, off); return [x, y - 0.028 + up - elevation(x, z), z] }
        for (let k = 0; k < 4; k++) {
          const a = o.half * (k / 2 - 1) + 0.01, b = a + o.half / 2 - 0.02
          quad(buf, T1(-0.05, b, 0.116), T1(0.8, b, 0.116), T1(0.8, a, 0.116), T1(-0.05, a, 0.116), null, k % 2 ? 0xcfb98f : 0xc6af86)
          quad(buf, T1(0.8, b, -0.1), T1(0.8, a, -0.1), T1(0.8, a, 0.116), T1(0.8, b, 0.116), null, 0xa08c69)
        }
      }
    }
    // The side walls follow the slope of the flights, their feet well in the ground.
    for (const side of [-1, 1])
      for (const r of o.runs) {
        if (r.bend) continue
        if (r.kit) {
          // (hill-kit.js draws the flight; here only the masonry under its flank, down to the ground beside it)
          const m = Math.max(1, Math.round((r.s1 - r.s0) / 1.6)), H = 1.3, v = side * (out - 0.05), h = (s) => r.y0 + ((r.y1 - r.y0) * (s - r.s0)) / (r.s1 - r.s0) + 0.05
          for (let k = 0; k < m; k++) {
            const a = r.s0 + ((r.s1 - r.s0) * k) / m, b = r.s0 + ((r.s1 - r.s0) * (k + 1)) / m - 1e-4, [x, , z] = at((a + b) / 2, side * (out + 0.4), 0), [X, , Z] = at((a + b) / 2, side * (out + 2.4), 0)
            if (roadwayAt(x, z, o.via)) continue
            const low = Math.min(elevation(x, z), elevation(X, Z), footBeside(o, side, a) ?? 1e9, footBeside(o, side, b) ?? 1e9) - 0.5, buf = tile(x, z).step
            for (let row = Math.floor(low / H); row * H < Math.max(h(a), h(b)); row++) {
              const y = (s, at) => Math.min(h(s), at * H)
              if (y(a, row) < h(a) || y(b, row) < h(b)) quad(buf, at(a, v, y(a, row)), at(b, v, y(b, row)), at(b, v, y(b, row + 1)), at(a, v, y(a, row + 1)), null, [0xb39a6d, 0xa98f63, 0xbaa277][(k + row * 2 + 300) % 3])
            }
          }
          continue
        }
        const m = Math.max(1, Math.ceil((r.s1 - r.s0) / 1.4))
        for (let k = 0; k < m; k++) {
          const a = r.s0 + ((r.s1 - r.s0) * k) / m, b = r.s0 + ((r.s1 - r.s0) * (k + 1)) / m - 1e-4,
            ya = r.y0 + ((r.y1 - r.y0) * k) / m + 0.42, yb = r.y0 + ((r.y1 - r.y0) * (k + 1)) / m + 0.42
          const mid = at((a + b) / 2, side * out, 0)
          if (roadwayAt(mid[0], mid[2], o.via)) continue
          const buf = tile(mid[0], mid[2]).step, u = side * W, v = side * out
          quad(buf, at(a, u, ya), at(b, u, yb), at(b, v, yb), at(a, v, ya), null, 0xe2d6bb)
          quad(buf, at(a, u, ya - 0.9), at(b, u, yb - 0.9), at(b, u, yb), at(a, u, ya), null, 0xc2b18e)
          quad(buf, at(a, v, ya - 2), at(b, v, yb - 2), at(b, v, yb), at(a, v, ya), null, 0xb7a582)
          quad(buf, at(a, u, ya - 0.9), at(a, v, ya - 0.9), at(a, v, ya), at(a, u, ya), null, 0xb7a582)
          quad(buf, at(b, u, yb - 0.9), at(b, v, yb - 0.9), at(b, v, yb), at(b, u, yb), null, 0xb7a582)
        }
      }
  }
  yield 'pause'
  for (const o of stairs) o.via = byKey[o.key]
  // Lays one square (only: its key), or everything (null). It stops for breath after every piece of street.
  function* lay(only) {
  const skip = (x, z) => only !== null && keyOf(x, z) !== only
  const X0 = only === null ? 0 : Math.floor((only + 32768) / 65536) * SQUARE, Z0 = only === null ? 0 : (only - Math.floor((only + 32768) / 65536) * 65536) * SQUARE
  const apart = (q, more) => only !== null && (Math.max(q.x, q.X) < X0 - more || Math.min(q.x, q.X) > X0 + SQUARE + more || Math.max(q.z, q.Z) < Z0 - more || Math.min(q.z, q.Z) > Z0 + SQUARE + more)
  for (const o of stairs) {
    const { x, z } = o.segs[0]
    if (skip(x, z)) continue
    pin = PLAN && tile(x, z)
    stair(o)
    pin = null
    yield
  }
  // The squares before the great buildings (four corners each), in slabs that lie just under any street across them.
  if (PLAN) for (const { id, poly: [a, b, c, d] } of PLAN.paved) {
    if (only !== null && (Math.max(a[0], b[0], c[0], d[0]) < X0 - 1 || Math.min(a[0], b[0], c[0], d[0]) > X0 + SQUARE + 1 || Math.max(a[1], b[1], c[1], d[1]) < Z0 - 1 || Math.min(a[1], b[1], c[1], d[1]) > Z0 + SQUARE + 1)) continue
    const step = /^foot-/.test(id) ? 1.5 : 3 // (at the foot of a hill the ground bends)
    const n = Math.ceil(Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - d[0], c[1] - d[1])) / step), m = Math.ceil(Math.max(Math.hypot(d[0] - a[0], d[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])) / step)
    const at = (i, j) => { const u = i / n, v = j / m; return [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v) }
    const turn = Math.atan2(b[1] - a[1], b[0] - a[0]), C = Math.cos(turn), S = Math.sin(turn)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const [x, z] = at(i + 0.5, j + 0.5)
        if (skip(x, z) || onStair(x, z, 1)) continue
        const Q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]
        // (nor where the ground makes a step under it)
        { const y = Q.map(([p, q]) => elevation(p, q)); if (step < 2 && Math.max(...y) - Math.min(...y) > 0.18) continue }
        // (not under a terrace wall or its bank)
        if ([[x, z], ...Q].some(([p, q]) => wallsNear(p, q).some((w) => { const o = byWall(w, p, q, 6); return o && o.back > -0.3 && o.back < 4 }))) continue
        quad(tile(x, z).slab, ...Q.map((p) => [p[0], 0.034, p[1]]), Q.map(([x, z]) => [(x * C + z * S) / SCALE, (z * C - x * S) / SCALE]))
      }
      yield
    }
  }
  for (const base of bases) {
    if (skip(base.x, base.z)) continue
    const { x, z, floor, sides } = base
    const buf = tile(x, z).step
    for (const [p, q] of sides) {
      const foot = Math.min(p[2], q[2]) - 0.35
      quad(buf, [p[0], foot - p[2], p[1]], [q[0], foot - q[2], q[1]], [q[0], floor + 0.04 - q[2], q[1]], [p[0], floor + 0.04 - p[2], p[1]], null, 0xa9956f)
    }
  }
  for (let k = 0; k < fronts.length; k++) {
    if (skip(fronts[k].x, fronts[k].z)) continue
    const { x, z, yaw, w, from, to, n: i = k } = fronts[k]
    yield
    const c = Math.cos(yaw), s = Math.sin(yaw), y = 0.045 + (i % 4) * (PLAN ? 0.012 : 0.002) // (far enough apart not to flicker where two overlap)
    const P = (u, v) => [x + u * c + v * s, y, z - u * s + v * c]
    const T1 = tile(x, z).slab
    // Laid in one sheet where the ground is even, in squares of the height map's own step where it is not.
    const C = [P(-w / 2, from), P(w / 2, from), P(w / 2, to), P(-w / 2, to)]
    const bends = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]].some(([a, b]) => strays(C[a][0], C[a][2], C[b][0], C[b][2], elevation, 0.03)) ||
      Math.abs(elevation(C[0][0], C[0][2]) + elevation(C[2][0], C[2][2]) - elevation(C[1][0], C[1][2]) - elevation(C[3][0], C[3][2])) > 0.04
    const n = bends ? Math.ceil(w / 1.5) : 1, m = bends ? Math.max(1, Math.ceil((to - from) / 1.5)) : 1
    for (let k = 0; k < n; k++) for (let l = 0; l < m; l++) {
      const a = -w / 2 + (w * k) / n, b = a + w / n, c0 = from + ((to - from) * l) / m, c1 = c0 + (to - from) / m
      quad(T1, P(a, c0), P(a, c1), P(b, c1), P(b, c0), [[c0 / SCALE, a / SCALE], [c1 / SCALE, a / SCALE], [c1 / SCALE, b / SCALE], [c0 / SCALE, b / SCALE]])
    }
  }
  for (const [vi, v] of viae.entries()) {
    if (v.stairs) continue
    const c = v.carriage / 2,
      k = v.kerb,
      side = v.side
    // 20 Dec: a clear 5 cm over any flat ground (the Forum's flags, plazas, clearings) so nothing shows through.
    const bias = 0.05 + v.carriage * 0.0015 + (vi % 5) * 0.0004 // wider streets lie on top (viae.js rank)
    const kerbH = v.slabbed ? HEIGHT.kerb : 0.08
    const sideH = v.slabbed ? HEIGHT.side : 0.025
    const crown = HEIGHT.crown
    // Camber across the roadway: offsets and heights.
    const across = [-c, -c / 2, 0, c / 2, c],
      lift = [0.012, crown * 0.72, crown, crown * 0.72, 0.012]
    const rural = v.cls === 'via'
    // Mitred joins (20 Dec): where two pieces of one street meet, both use the bisecting normal, so the strips
    // share their edge exactly (no kinks, gaps or overlapping slabs at a bend).
    const join = (a, b, nx, nz) => {
      if (!a || !b || Math.hypot(a.X - b.x, a.Z - b.z) > 0.05) return null
      let mx = -a.dz - b.dz,
        mz = a.dx + b.dx
      const L = Math.hypot(mx, mz)
      if (L < 1e-3) return null
      mx /= L
      mz /= L
      const cs = mx * nx + mz * nz
      return cs < 0.6 ? null : [mx / cs, mz / cs]
    }
    const segs = v.drawn || v.segs
    for (let si = 0; si < segs.length; si++) {
      const q = segs[si]
      if (apart(q, 8)) continue
      yield
      // At the street's ends, a street it carries straight on into shares the mitre too (one continuous road).
      const J0 = join(segs[si - 1] || (si === 0 && carried(v, q, 'start')), q, -q.dz, q.dx),
        J1 = join(q, segs[si + 1] || (si === segs.length - 1 && carried(v, q, 'end')), -q.dz, q.dx)
      // Long straight country roads take longer pieces (fewer triangles); near another street the pieces are
      // 1 m, so the cuts at a junction follow its corner closely.
      const long = rural ? 9 : 5
      const cuts = [0]
      for (let t = 0; t < q.l - 1e-6; ) {
        const close = nearOther(q.x + q.dx * t, q.z + q.dz * t, v, c + k + side + 2) ||
          nearOther(q.x + q.dx * Math.min(q.l, t + long), q.z + q.dz * Math.min(q.l, t + long), v, c + k + side + 2)
        let step = Math.min(q.l - t, close ? 1 : long)
        // On the bigger city's slopes a piece is no longer than the street stays straight under it (both its edges).
        if (PLAN) while (step > 0.8 && [-1, 0, 1].some((s) => strays(q.x + q.dx * t - q.dz * s * v.half, q.z + q.dz * t + q.dx * s * v.half, q.x + q.dx * (t + step) - q.dz * s * v.half, q.z + q.dz * (t + step) + q.dx * s * v.half, elevation, 0.03))) step /= 2
        t += step
        if (q.l - t < 1e-6) t = q.l
        cuts.push(t)
      }
      if (q.l - cuts.at(-2) < 0.3 && cuts.length > 2) cuts.splice(-2, 1)
      const n = cuts.length - 1
      for (let i = 0; i < n; i++) {
        const t0 = cuts[i],
          t1 = cuts[i + 1]
        const mx = q.x + q.dx * (t0 + t1) / 2,
          mz = q.z + q.dz * (t0 + t1) / 2
        if (skip(mx, mz) || wet(mx, mz)) continue
        // Running along a higher street (a doubled line or the mouth of a fork): that street is the surface.
        if (PLAN && ownFloor(mx, mz)) continue // (a great building has its own floor)
        const T0 = tile(mx, mz), under = hidden(v, mx, mz, q), low0 = under0(mx, mz)
        // (but where it begins, a metre or two are laid flat under that street, so that no earth shows between)
        if (under && !(PLAN && [t0 - 1.3, t1 + 1.3].some((t) => t > -0.01 && t < q.l + 0.01 && !hidden(v, q.x + q.dx * t, q.z + q.dz * t, q)))) continue
        // Right-hand normal.
        const nx = -q.dz,
          nz = q.dx
        const P = (t, o, y) => {
          const J = t <= 1e-6 ? J0 : t >= q.l - 1e-6 ? J1 : null
          const ex = J ? J[0] : nx,
            ez = J ? J[1] : nz
          return [q.x + q.dx * t + ex * o, y + bias, q.z + q.dz * t + ez * o]
        }
        const s0 = (q.s + t0) / SCALE,
          s1 = (q.s + t1) / SCALE
        // Under a higher-ranked street's roadway this one is not laid at all (one surface at the junction).
        const pieceMx = (o) => [mx + nx * o, mz + nz * o]
        if (under) {
          quad(T0.lava, P(t0, -c, low0 - bias), P(t0, c, low0 - bias), P(t1, c, low0 - bias), P(t1, -c, low0 - bias), [[-c / SCALE, s0], [c / SCALE, s0], [c / SCALE, s1], [-c / SCALE, s1]])
          continue
        }
        for (let j = 0; j < 4; j++) {
          const o0 = across[j],
            o1 = across[j + 1]
          if (above(...pieceMx((o0 + o1) / 2), v, -0.05) || padAt(...pieceMx((o0 + o1) / 2), -0.05)) {
            // (its first metre there is laid all the same, flat and just under that surface, so that no earth shows between)
            if (PLAN && !above(...pieceMx((o0 + o1) / 2), v, -1.2) && !padAt(...pieceMx((o0 + o1) / 2), -1.2)) quad(T0.lava, P(t0, o0, low0 - bias), P(t0, o1, low0 - bias), P(t1, o1, low0 - bias), P(t1, o0, low0 - bias), [[o0 / SCALE, s0], [o1 / SCALE, s0], [o1 / SCALE, s1], [o0 / SCALE, s1]])
            continue
          }
          quad(T0.lava, P(t0, o0, lift[j]), P(t0, o1, lift[j + 1]), P(t1, o1, lift[j + 1]), P(t1, o0, lift[j]), [
            [o0 / SCALE, s0],
            [o1 / SCALE, s0],
            [o1 / SCALE, s1],
            [o0 / SCALE, s1],
          ])
        }
        // Wheel ruts: a worn pair either side of the crown (town streets).
        if (!rural) for (const centre of v.carriage >= 4 ? [-c / 2, c / 2] : [0])
          for (const off of [-0.7, 0.7]) {
            const o = centre + off,
              y = crown * (1 - Math.abs(o) / c) * 0.9 + 0.017
            if (above(mx + nx * o, mz + nz * o, v, 0.3) || padAt(mx + nx * o, mz + nz * o, 0.3)) continue
            quad(T0.rut, P(t0, o - 0.11, y), P(t0, o + 0.11, y), P(t1, o + 0.11, y), P(t1, o - 0.11, y))
          }
        for (const s of [-1, 1]) {
          const a = s * c,
            b = s * (c + k)
          // Beside a terrace wall, a cliff or a house on the bigger city's hills a footway keeps the width it has room for.
          let wide = side
          if (PLAN) {
            const free = (w) => [t0 + 0.2, (t0 + t1) / 2, t1 - 0.2].every((t) => clear(q.x + q.dx * t, q.z + q.dz * t, nx * s, nz * s, c + k + w))
            while (wide > 0.5 && !free(wide)) wide -= side / 8
          }
          const e = s * (c + k + wide)
          const order = (p, q2, r, u) => (s > 0 ? [p, q2, r, u] : [q2, p, u, r])
          // Stop the kerb and footway where another street's roadway crosses,
          // and the footway where it would run into a building or monument.
          const mo = s * (c + k + side * 0.5)
          if (laidRoadwayAt(mx + nx * s * (c + k * 0.5), mz + nz * s * (c + k * 0.5), v)) continue
          // Inside a junction the pad carries the kerb round the corner (below).
          if (padAt(mx + nx * s * (c + k * 0.5), mz + nz * s * (c + k * 0.5), k + 0.05)) continue
          // A lower-ranked street's footway stops at the higher one's footway too (no doubled slabs).
          const fx0 = mx + nx * mo,
            fz0 = mz + nz * mo
          const footOK =
            (PLAN ? wide > 0.5 : open(mx + nx * s * (c + k + side - 0.2), mz + nz * s * (c + k + side - 0.2))) &&
            !laidRoadwayAt(fx0, fz0, v) &&
            !above(fx0, fz0, v, side + 0.2) &&
            !padAt(fx0, fz0, k + side * 0.5)
          // Kerb face, kerb top, footway or verge, footway outer face.
          const kerbCol = v.slabbed ? 0xbdb3a2 : 0x8f8b84
          quad(T0.plain, ...order(P(t0, a, 0), P(t0, a, kerbH), P(t1, a, kerbH), P(t1, a, 0)).slice(0), null, kerbCol)
          quad(T0.plain, ...order(P(t0, a, kerbH), P(t0, b, kerbH), P(t1, b, kerbH), P(t1, a, kerbH)), null, (i + vi) % 3 ? kerbCol : 0xcac0ae)
          if (!footOK) {
            // Kerb face down the far side only.
            quad(T0.plain, ...order(P(t0, b, kerbH), P(t0, b, 0), P(t1, b, 0), P(t1, b, kerbH)), null, 0xa58d6b)
          } else if (v.slabbed) {
            quad(T0.slab, ...order(P(t0, b, sideH), P(t0, e, sideH), P(t1, e, sideH), P(t1, b, sideH)), [
              [0, s0 * 1.3],
              [wide / SCALE, s0 * 1.3],
              [wide / SCALE, s1 * 1.3],
              [0, s1 * 1.3],
            ])
            quad(T0.plain, ...order(P(t0, e, sideH), P(t0, e, 0), P(t1, e, 0), P(t1, e, sideH)), null, 0xa58d6b)
          } else quad(T0.plain, ...order(P(t0, b, sideH), P(t0, e, 0.01), P(t1, e, 0.01), P(t1, b, sideH)), null, (i + vi) % 2 ? 0xc4ab83 : 0xbaa078)
        }
        // A drain grate at the roadway edge every few pieces on town streets.
        if (v.urban && v.cls !== 'lane' && (i + vi) % 6 === 0) {
          const o = (i % 2 ? 1 : -1) * (c - 0.35)
          const cx = mx + nx * o,
            cz = mz + nz * o
          const y = 0.03 + bias
          for (let g = -2; g <= 2; g++) {
            const gx = cx + q.dx * g * 0.12,
              gz = cz + q.dz * g * 0.12
            quad(T0.plain, [gx - nx * 0.25 - q.dx * 0.04, y, gz - nz * 0.25 - q.dz * 0.04], [gx + nx * 0.25 - q.dx * 0.04, y, gz + nz * 0.25 - q.dz * 0.04], [gx + nx * 0.25 + q.dx * 0.04, y, gz + nz * 0.25 + q.dz * 0.04], [gx - nx * 0.25 + q.dx * 0.04, y, gz - nz * 0.25 + q.dz * 0.04], null, 0x1f1a18)
          }
        }
      }
    }
    // Rounded ends (20 Dec: "roads abruptly end"): a street that stops short of another roadway finishes in a
    // half-round of roadway, kerb and footway instead of a cut edge.
    for (const [q, t, sgn] of [[segs[0], 0, -1], [segs.at(-1), segs.at(-1)?.l, 1]]) {
      if (!q) continue
      const ex = q.x + q.dx * t,
        ez = q.z + q.dz * t
      if (skip(ex, ez) || (PLAN && ownFloor(ex, ez))) continue
      const fx = q.dx * sgn,
        fz = q.dz * sgn
      // No cap where the end meets another street's roadway, ahead or to either side (it is a junction).
      let meets = roadwayAt(ex, ez, v)
      for (let a = 0; a < 8 && !meets; a++) meets = roadwayAt(ex + Math.cos(a * 0.785) * (c + 1.2), ez + Math.sin(a * 0.785) * (c + 1.2), v)
      if (wet(ex, ez) || onBridge(ex, ez, 3)) continue
      const T0 = tile(ex, ez)
      if (meets) {
        // (It may stop a little short of that roadway, or meet it at a slant: its own goes on, flat and just underneath, till
        // all its width is in it.)
        const into = (o, l) => roadwayAt(ex + fx * l - fz * o, ez + fz * l + fx * o, v)
        if (PLAN) for (let j = 0; j < 4; j++) {
          const o0 = -c + (c * j) / 2, o1 = o0 + c / 2
          let l = 0
          while (l < 4 && !(into(o0 * 0.98, l) && into(o1 * 0.98, l))) l += 0.4
          if (l > 0 && l < 4) { const P = (o, m) => [ex + fx * m - fz * o, under0(ex, ez), ez + fz * m + fx * o]; quad(T0.lava, P(o0, -0.6), P(o0, l + 0.3), P(o1, l + 0.3), P(o1, -0.6), [[o0 / SCALE, 0], [o0 / SCALE, l / SCALE], [o1 / SCALE, l / SCALE], [o1 / SCALE, 0]]) }
        }
        continue
      }
      // An open end: the roadway stops at a line of kerbstones laid flush, and the footways are cut square.
      if (PLAN && PLAN.openEnds.some(([x, z]) => Math.hypot(x - ex, z - ez) < 1)) {
        const P = (f, o, y) => [ex + fx * f - fz * o, y + bias, ez + fz * f + fx * o]
        quad(T0.plain, P(-0.1, -c, 0.05), P(-0.1, c, 0.05), P(0.4, c, 0.05), P(0.4, -c, 0.05), null, 0xbdb3a2)
        const edge = (a, b, h) => quad(T0.plain, P(0, a, h), P(0, b, h), P(0, b, 0), P(0, a, 0), null, 0xa58d6b), out = c + k + (v.slabbed ? side : 0)
        edge(-out, -c - k, v.slabbed ? sideH : 0), edge(-c - k, -c, kerbH), edge(c, c + k, kerbH), edge(c + k, out, v.slabbed ? sideH : 0)
        continue
      }
      const N = 10
      const at = (r, k2, y) => {
        const a = -Math.PI / 2 + (Math.PI * k2) / N
        // Local frame: forward (fx, fz), right (-fz, fx).
        const f = Math.cos(a) * r,
          rr = Math.sin(a) * r
        return [ex + fx * f - fz * rr, y + bias, ez + fz * f + fx * rr]
      }
      for (let k2 = 0; k2 < N; k2++) {
        const ctr = [ex, crown * 0.72 + bias, ez]
        quad(T0.lava, ctr, at(c, k2, 0.012), at(c, k2 + 1, 0.012), ctr, [
          [0, 0],
          [c / SCALE, 0],
          [c / SCALE, 0.3],
          [0, 0],
        ])
        quad(T0.plain, at(c, k2, 0), at(c, k2 + 1, 0), at(c, k2 + 1, kerbH), at(c, k2, kerbH), null, 0xbdb3a2)
        quad(T0.plain, at(c, k2, kerbH), at(c, k2 + 1, kerbH), at(c + k, k2 + 1, kerbH), at(c + k, k2, kerbH), null, 0xbdb3a2)
        if (v.slabbed && open(...[at(c + k + side - 0.2, k2, 0)].map((P3) => [P3[0], P3[2]])[0])) {
          quad(T0.slab, at(c + k, k2, sideH), at(c + k, k2 + 1, sideH), at(c + k + side, k2 + 1, sideH), at(c + k + side, k2, sideH), [
            [0, 0],
            [0, 0.3],
            [side / SCALE, 0.3],
            [side / SCALE, 0],
          ])
          quad(T0.plain, at(c + k + side, k2, sideH), at(c + k + side, k2 + 1, sideH), at(c + k + side, k2 + 1, 0), at(c + k + side, k2, 0), null, 0xa58d6b)
        } else quad(T0.plain, at(c + k, k2, kerbH), at(c + k, k2 + 1, kerbH), at(c + k, k2 + 1, 0), at(c + k, k2, 0), null, 0xa58d6b)
      }
    }
  }
  // Junction pads (junctions.js): one paved surface where streets meet, its corner edges kerbed with a
  // footway, so the kerb turns the corner; the streets' own roadway, kerbs and footways stop at the pad.
  for (const j of junctions) {
    if (skip(j.x, j.z) || (PLAN && ownFloor(j.x, j.z))) continue
    yield
    const T0 = tile(j.x, j.z)
    const y = 0.05 + j.top.carriage * 0.0015 + 0.004 + HEIGHT.crown * 0.8
    const kH = j.slabbed ? HEIGHT.kerb : 0.08,
      sH = j.slabbed ? HEIGHT.side : 0.025
    const k = j.kerb,
      side = j.side || 0.6
    const H = j.hull
    const cx = H.reduce((s, p) => s + p[0], 0) / H.length,
      cz = H.reduce((s, p) => s + p[1], 0) / H.length
    const uv = (x, z) => [x / SCALE, z / SCALE]
    for (let i = 0; i < H.length; i++) {
      const [ax, az] = H[i],
        [bx, bz] = H[(i + 1) % H.length]
      quad(T0.lava, [cx, y, cz], [ax, y, az], [bx, y, bz], [cx, y, cz], [uv(cx, cz), uv(ax, az), uv(bx, bz), uv(cx, cz)])
    }
    const B = 0.05 + j.top.carriage * 0.0015
    const normals = j.edges.map(({ a, b }) => {
      const ex = b[0] - a[0],
        ez = b[1] - a[1],
        l = Math.hypot(ex, ez) || 1
      return [ez / l, -ex / l] // outward (the hull is counter-clockwise)
    })
    const band = (ax, az, bx, bz, ox, oz, [a0, b0], [a1, b1], h0, h1, buf, colour, uvs) =>
      quad(buf, [ax + ox * a0, h0 + B, az + oz * a0], [bx + ox * b0, h0 + B, bz + oz * b0], [bx + ox * b1, h1 + B, bz + oz * b1], [ax + ox * a1, h1 + B, az + oz * a1], uvs, colour)
    // At each corner the kerb and the footway are as wide as those of the street that comes in there (on even ground: the
    // ground of a slope is sunk under the widest).
    const even = ([x, z]) => [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([p, q]) => Math.abs(elevation(x + p, z + q) - elevation(x, z)) < 0.12)
    const wide = j.edges.map(({ a }) => { const v = PLAN && even(a) && j.mouths[a[2]]?.v; return v && v.slabbed === j.slabbed ? [v.kerb, v.slabbed ? v.side : side] : [k, side] })
    j.edges.forEach(({ a, b, mouth }, i) => {
      // Where a street comes in, its last piece may stop up to a metre short: roadway and kerb go on a little under it.
      if (mouth && PLAN) {
        const m = j.mouths[a[2]].v, mk = m.kerb, ms = m.slabbed ? m.side : 0.6
        const [ox, oz] = normals[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, low = 0.05 + m.carriage * 0.0015 + 0.006
        const P = (along, out, y) => [a[0] + ux * along + ox * out, y, a[1] + uz * along + oz * out]
        quad(T0.lava, P(0, -0.1, low), P(l, -0.1, low), P(l, 1.3, low), P(0, 1.3, low), [[-0.1, 0], [-0.1, l], [1.3, l], [1.3, 0]].map(([o, t]) => uv(P(t, o, 0)[0], P(t, o, 0)[2])))
        for (const [t0, t1] of [[-k, 0], [l, l + k]]) quad(T0.plain, P(t0, -0.1, LOW + 0.02), P(t1, -0.1, LOW + 0.02), P(t1, 1.3, LOW + 0.02), P(t0, 1.3, LOW + 0.02), null, 0xbdb3a2)
        if (j.slabbed) for (const [t0, t1] of [[-k - side, -k], [l + k, l + k + side]]) quad(T0.slab, P(t0, -0.1, LOW + 0.01), P(t1, -0.1, LOW + 0.01), P(t1, 1.3, LOW + 0.01), P(t0, 1.3, LOW + 0.01), [[0, 0], [side / SCALE, 0], [side / SCALE, 0.1], [0, 0.1]])
        // (Its kerb and footway too, at their own height, so that neither ends in a step before the corner.)
        const mH = m.slabbed ? HEIGHT.kerb : 0.08, fH = m.slabbed ? HEIGHT.side : 0.025, y0 = low - 0.012
        for (const [t0, t1, face] of [[-mk, 0, 0], [l, l + mk, l]]) {
          if ([0.2, 0.7, 1.2].some((o) => { const [x, , z] = P((t0 + t1) / 2, o, 0); return laidRoadwayAt(x, z, m) || padAt(x, z, -0.1) })) continue // (never across another street)
          quad(T0.plain, P(t0, 0, y0 + mH), P(t1, 0, y0 + mH), P(t1, 1.2, y0 + mH), P(t0, 1.2, y0 + mH), null, 0xbdb3a2)
          for (const q of [[P(face, 0, y0), P(face, 0, y0 + mH), P(face, 1.2, y0 + mH), P(face, 1.2, y0)]]) quad(T0.plain, ...(face ? q.reverse() : q), null, 0xbdb3a2)
        }
        if (m.slabbed && j.slabbed) for (const [t0, t1, edge] of [[-mk - ms, -mk, -mk - ms], [l + mk, l + mk + ms, l + mk + ms]]) {
          // (nor where the ground bends under it)
          { const [p, q, r, u] = [P(t0, 0, 0), P(t1, 0, 0), P(t1, 1.2, 0), P(t0, 1.2, 0)]; if ([[p, r], [q, u], [p, u], [q, r]].some(([a, b]) => strays(a[0], a[2], b[0], b[2], elevation, 0.03))) continue }
          // (not where the street has no room for one)
          if (![0.3, 1.1].every((o) => { const [x, , z] = P((t0 + t1) / 2, o, 0); return open(x, z) && !laidRoadwayAt(x, z, m) && !padAt(x, z, -0.1) })) continue
          quad(T0.slab, P(t0, 0, y0 + fH), P(t1, 0, y0 + fH), P(t1, 1.2, y0 + fH), P(t0, 1.2, y0 + fH), [[0, 0], [ms / SCALE, 0], [ms / SCALE, 1.2 / SCALE], [0, 1.2 / SCALE]])
          const q = [P(edge, 0, y0 + fH), P(edge, 0, 0), P(edge, 1.2, 0), P(edge, 1.2, y0 + fH)]
          quad(T0.plain, ...(edge > 0 ? q.reverse() : q), null, 0xa58d6b)
        }
      }
      if (mouth) return
      const [ox, oz] = normals[i]
      const [ax, az] = a,
        [bx, bz] = b
      // Kerb face, kerb top, then the footway (or a verge out of town) and its outer face.
      quad(T0.plain, [ax, B, az], [bx, B, bz], [bx, kH + B, bz], [ax, kH + B, az], null, 0xbdb3a2)
      const [[ka, sa], [kb, sb]] = [wide[i], wide[(i + 1) % H.length]], K = [ka, kb], S = [ka + sa, kb + sb]
      band(ax, az, bx, bz, ox, oz, [0, 0], K, kH, kH, T0.plain, 0xbdb3a2)
      if (j.slabbed) {
        const l = Math.hypot(bx - ax, bz - az)
        band(ax, az, bx, bz, ox, oz, K, S, sH, sH, T0.slab, null, [
          [0, 0],
          [l / SCALE, 0],
          [l / SCALE, side / SCALE],
          [0, side / SCALE],
        ])
        band(ax, az, bx, bz, ox, oz, S, S, sH, 0, T0.plain, 0xa58d6b)
      } else band(ax, az, bx, bz, ox, oz, K, S, sH, 0.01, T0.plain, 0xc4ab83)
    })
    // Round each kerbed corner: a fan between the two edges' outward normals (or, beside a mouth, between
    // the street's own side and the corner edge), so kerb and footway are continuous.
    const fan = (px, pz, a0, a1, [k, side]) => {
      let d = a1 - a0
      while (d > Math.PI) d -= 2 * Math.PI
      while (d < -Math.PI) d += 2 * Math.PI
      const N = Math.max(1, Math.ceil(Math.abs(d) / 0.3))
      for (let n = 0; n < N; n++) {
        const u0 = a0 + (d * n) / N,
          u1 = a0 + (d * (n + 1)) / N
        const p = (r, u, h) => [px + Math.cos(u) * r, h + B, pz + Math.sin(u) * r]
        quad(T0.plain, p(0, u0, kH), p(0, u1, kH), p(k, u1, kH), p(k, u0, kH), null, 0xbdb3a2)
        if (j.slabbed) {
          quad(T0.slab, p(k, u0, sH), p(k, u1, sH), p(k + side, u1, sH), p(k + side, u0, sH), [
            [0, 0],
            [0.1, 0],
            [0.1, 0.1],
            [0, 0.1],
          ])
          quad(T0.plain, p(k + side, u0, sH), p(k + side, u1, sH), p(k + side, u1, 0), p(k + side, u0, 0), null, 0xa58d6b)
        }
      }
    }
    for (let i = 0; i < H.length; i++) {
      const prev = (i - 1 + H.length) % H.length
      const ein = j.edges[prev],
        eout = j.edges[i]
      if (ein.mouth && eout.mouth) continue
      const [px, pz] = H[i]
      const dirOf = (e, ni) => {
        if (!e.mouth) return Math.atan2(normals[ni][1], normals[ni][0])
        // Beside a mouth: the street's side, pointing away from its centre line.
        const m = j.mouths.find((m) => Math.hypot(m.x + m.nx * m.c - px, m.z + m.nz * m.c - pz) < 0.05 || Math.hypot(m.x - m.nx * m.c - px, m.z - m.nz * m.c - pz) < 0.05)
        if (!m) return Math.atan2(normals[ni][1], normals[ni][0])
        return Math.atan2(pz - m.z, px - m.x)
      }
      fan(px, pz, dirOf(ein, prev), dirOf(eout, i), wide[i])
    }
  }
  // What the converter found still open between two pieces of roadway: a small flat piece in each spot, under them.
  if (PLAN) for (const [x, z] of PLAN.gaps) {
    if (skip(x, z)) continue
    const Q = [[x - 0.45, z - 0.45], [x - 0.45, z + 0.45], [x + 0.45, z + 0.45], [x + 0.45, z - 0.45]]
    quad(tile(x, z).lava, ...Q.map(([a, b]) => [a, under0(x, z), b]), Q.map(([a, b]) => [a / SCALE, b / SCALE]))
  }
  // Simple solids into the plain buffers.
  function block(buf, x, y, z, w, h, d, yaw, colour) {
    const cs = Math.cos(yaw),
      sn = Math.sin(yaw)
    const p = (a, b, c2) => [x + a * cs + c2 * sn, y + b, z - a * sn + c2 * cs]
    const X = w / 2,
      Z = d / 2
    const v = [p(-X, 0, -Z), p(X, 0, -Z), p(X, 0, Z), p(-X, 0, Z), p(-X, h, -Z), p(X, h, -Z), p(X, h, Z), p(-X, h, Z)]
    quad(buf, v[4], v[7], v[6], v[5], null, colour)
    quad(buf, v[0], v[1], v[5], v[4], null, colour)
    quad(buf, v[1], v[2], v[6], v[5], null, colour)
    quad(buf, v[2], v[3], v[7], v[6], null, colour)
    quad(buf, v[3], v[0], v[4], v[7], null, colour)
  }
  // Stepping stones across the roadway, with gaps for the wheels.
  for (const s of crossings) {
    if (skip(s.x, s.z)) continue
    const yaw = Math.atan2(s.dx, s.dz)
    const nx = -s.dz,
      nz = s.dx
    const n = s.width > 5 ? 3 : 2
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * (s.width / (n + 0.4))
      block(tile(s.x, s.z).plain, s.x + nx * o, 0.02, s.z + nz * o, 0.95, 0.24, 0.62, yaw, 0x8e8a86)
    }
  }
  // Milestones: a column on a square base, about five feet high.
  for (const m of milestones) {
    if (skip(m.x, m.z)) continue
    const b = tile(m.x, m.z).plain
    block(b, m.x, 0, m.z, 0.8, 0.3, 0.8, m.yaw, 0xb7ab97)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2,
        a2 = ((i + 1) / 8) * Math.PI * 2,
        r = 0.27
      const P = (ang, y) => [m.x + Math.cos(ang) * r, y, m.z + Math.sin(ang) * r]
      quad(b, P(a, 0.3), P(a2, 0.3), P(a2, 1.55), P(a, 1.55), null, i % 2 ? 0xd8ccb5 : 0xcfc2aa)
    }
    block(b, m.x, 1.55, m.z, 0.6, 0.08, 0.6, m.yaw, 0xc5b9a3)
  }
  // Board posts.
  for (const s of boards) if (!skip(s.x, s.z)) block(tile(s.x, s.z).plain, s.x, 0, s.z, 0.14, 2.2, 0.14, s.yaw, 0x6b3a22)
  }
  yield 'pause'
  const group = new T.Group()
  group.name = 'paving'
  const meshes = []
  let triangles = 0
  const LOOKS = { lava, slab: slabMat, plain, step: plain, rut: rutMat }
  const shape = ([pos, uv, colour]) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(pos, 3))
    if (uv.length) g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    if (colour.length) g.setAttribute('color', new T.BufferAttribute(colour, 3))
    g.computeVertexNormals()
    return g
  }
  function mesh(t, key, g) {
    const m = new T.Mesh(g, LOOKS[key])
    m.userData.kind = key
    m.name = 'paving-' + key
    m.receiveShadow = key !== 'rut'
    m.renderOrder = key === 'rut' ? 1 : 0
    t.meshes.push(m)
    return m
  }
  const show = (m) => {
    group.add(m)
    meshes.push(m)
    triangles += (m.geometry.index || m.geometry.attributes.position).count / 3
  }
  // A square's meshes on the bigger map, a piece of loose triangles (loose.js) at a time, with shared corners (corners.js). None is made from more
  // than MOST bytes of loose triangles (a phone is handed each whole).
  // On its slopes every piece is split until it lies along the ground (stairs keep their level treads).
  const MOST = 480 * 1024
  const ROOM = 20480 // corners as they come, before sharing: what MOST bytes of the plainest hold
  const spare = [] // (a square may be laid at once while another is half done: each has its own, and one is kept)
  function* finish(t) {
    const corners = spare.pop() || new Corners(ROOM)
    for (const key in LOOKS) {
      const { pieces } = t[key]
      t[key] = null
      let bytes = 0
      const close = () => {
        const g = corners.take()
        g.computeBoundingSphere()
        mesh(t, key, g)
        for (const a of [...Object.values(g.attributes), g.index]) t.bytes += (a.data || a).array.byteLength
        bytes = 0
      }
      for (const piece of pieces) {
        const g = shape(Loose.of(piece))
        if (key !== 'step') drape(new T.Mesh(g, LOOKS[key]), elevation, { tol: 0.03 })
        const [position, uv, color, normal] = ['position', 'uv', 'color', 'normal'].map((name) => g.attributes[name]?.array || new Float32Array(0)), size = [position, uv, color, normal].reduce((s, q) => s + q.byteLength, 0)
        if (bytes && bytes + size > MOST) close(), yield
        // (A slice too big for one shape, on a very steep place, makes several.)
        for (let at = 0, whole = position.length / 3; at < whole; at += ROOM) {
          if (at) close(), yield
          corners.add({ position: position.subarray(at * 3, (at + ROOM) * 3), uv: uv.subarray(at * 2, (at + ROOM) * 2), color: color.subarray(at * 3, (at + ROOM) * 3), normal: normal.subarray(at * 3, (at + ROOM) * 3) })
        }
        bytes += size
        giveBack(piece) // (corners.js has copied it)
        yield
      }
      if (bytes) close(), yield
    }
    if (!spare.length) spare.push(corners)
  }
  let laying = null
  if (!PLAN) {
    drain(lay(null))
    for (const t of tiles.values()) for (const key in LOOKS) if (t[key].length) mesh(t, key, shape(t[key].whole())), show(t.meshes.at(-1)), (t[key] = null)
  } else {
    const squares = new Map()
    const has = (x, z) => { const k = keyOf(x, z); if (!squares.has(k)) squares.set(k, { key: k, x: (Math.floor(x / SQUARE) + 0.5) * SQUARE, z: (Math.floor(z / SQUARE) + 0.5) * SQUARE, half: SQUARE / 2 }) }
    for (const v of viae) for (const q of v.segs) for (let t = 0, n = Math.max(1, Math.ceil(q.l / 40)); t <= n; t++) for (const [a, b] of [[-9, -9], [9, -9], [9, 9], [-9, 9]]) has(q.x + (q.dx * q.l * t) / n + a, q.z + (q.dz * q.l * t) / n + b)
    for (const f of fronts) has(f.x, f.z)
    for (const f of bases) has(f.x, f.z)
    laying = new Laying({
      squares: [...squares.values()], load: 420, gone: 700,
      *make(k) {
        yield* lay(k)
        const t = tiles.get(k)
        if (!t) return { bytes: 0, meshes: [] }
        t.bytes = 0
        yield* finish(t)
        for (const m of t.meshes) (m.visible = false), show(m)
        tick = 0
        return { bytes: t.bytes, meshes: [...t.meshes] }
      },
      drop(k) {
        const t = tiles.get(k)
        tiles.delete(k)
        for (const b of bases) if (b.laid === t) b.laid = b.tops = null // (a house that has faded here would keep the whole square: sinkBase)
        for (const m of t?.meshes || []) {
          m.geometry.dispose()
          if (!m.parent) continue
          triangles -= m.geometry.index.count / 3
          meshes.splice(meshes.indexOf(m), 1)
          group.remove(m)
        }
      },
    })
    if (whole) laying.ready({ x: 0, z: 0 }, 1e6)
  }
  scene.add(group)
  // A house that fades takes its base with it: else the base alone stays standing in front of him. It goes down into the
  // ground by as much as the house has faded (part: 1 all there, 0 faded as far as it goes), and comes up again.
  const baseOf = new Map(bases.map((b) => [b.of, b]))
  function sinkBase(of, part) {
    const b = baseOf.get(of), t = b && tiles.get(keyOf(b.x, b.z))
    if (!t || t.step || !t.meshes.length) return // (not laid yet)
    if (b.laid !== t) {
      b.laid = t
      b.tops = []
      const tops = new Map(b.sides.flat().map(([x, z, y]) => [Math.fround(x) + ',' + Math.fround(z), Math.fround(b.floor + 0.04 - y)]))
      for (const { geometry: { attributes: { position: g } }, userData } of t.meshes) if (userData.kind === 'step') for (let i = 0; i < g.count; i++) {
        if (Math.abs(g.array[i * 3] - b.x) > 20 || Math.abs(g.array[i * 3 + 2] - b.z) > 20) continue
        const y = tops.get(g.array[i * 3] + ',' + g.array[i * 3 + 2])
        if (y === g.array[i * 3 + 1]) b.tops.push([g, i, y])
      }
    }
    for (const [g, i, y] of b.tops) {
      g.array[i * 3 + 1] = Math.min(y, -0.3 + (y + 0.3) * part)
      g.addUpdateRange(i * 3, 3)
      g.needsUpdate = true
    }
  }
  // Name boards and milestone inscriptions: textured planes, shown near Lucius.
  yield 'pause'
  const labels = []
  for (const s of boards) {
    const m = new T.Mesh(new T.PlaneGeometry(1.5, 0.34), boardMaterial(s.name))
    // Face along the street so the name reads as you walk up it.
    m.position.set(s.x, 1.95, s.z)
    m.rotation.y = s.yaw
    const back = m.clone()
    back.rotation.y += Math.PI
    // Clear of the 14 cm post, one on each side of it, so the post no longer cuts the name in half.
    for (const [q, side] of [[m, 1], [back, -1]]) q.position.x += side * 0.09 * Math.sin(s.yaw), (q.position.z += side * 0.09 * Math.cos(s.yaw))
    labels.push({ x: s.x, z: s.z, meshes: [m, back] })
    group.add(m, back)
  }
  yield 'pause'
  for (const s of milestones) {
    const m = new T.Mesh(new T.PlaneGeometry(0.3, 0.22), boardMaterial('I'))
    m.position.set(s.x, 1.1, s.z)
    m.rotation.y = s.yaw + Math.PI / 2
    const back = m.clone()
    back.rotation.y += Math.PI
    labels.push({ x: s.x, z: s.z, meshes: [m, back], tiny: true })
    group.add(m, back)
  }
  // (Every material follows the terrain in its vertex shader, see landscape.js relief().)
  // Street view: tiles whose nearest edge is beyond the fog are hidden.
  // Flyovers (sweep) show everything again.
  function showAll(at) {
    if (at && !streaming) laying?.step(at, 220, 3)
    for (const t of tiles.values()) for (const m of t.meshes) if (!laying || m.userData.out) m.visible = true
    tick = 0
  }
  // Pulled far out (boom over ~60 m), the joints' normal-map relief fades and
  // the ruts go: both are finer than a pixel there and only sparkle.
  let farNow = false
  function distance(boom) {
    const far = boom > 60
    const k = 0.9 * (1 - Math.min(1, Math.max(0, (boom - 40) / 50)) * 0.7)
    lava.normalScale.setScalar(k)
    if (far === farNow) return
    for (const m of [lava, slabMat, plain]) m.polygonOffsetFactor = far ? -1 : 0
    rutMat.polygonOffsetFactor = far ? -2 : -1
    farNow = far
    tick = 0
  }
  function update(p, dt, boom = 0) {
    distance(boom)
    if (!streaming) laying?.step(p, sight.paving) // (else stream.js does it)
    tick -= dt
    if (tick > 0) return
    tick = 0.25
    for (const t of tiles.values()) {
      const dx = Math.max(0, Math.abs(t.cx - p.x) - 128),
        dz = Math.max(0, Math.abs(t.cz - p.z) - 128)
      const show = Math.hypot(dx, dz) < sight.paving
      for (const m of t.meshes) if (!laying || m.userData.out) m.visible = show && !(farNow && m.material === rutMat)
    }
    for (const l of labels) {
      const show = Math.abs(l.x - p.x) < (l.tiny ? 26 : 48) && Math.abs(l.z - p.z) < (l.tiny ? 26 : 48)
      for (const m of l.meshes) m.visible = show
    }
  }
  // A shop reaches to its lot's edge, over the slabs before its house and sometimes a street's own: while he is in it no paving is
  // drawn inside its four walls, where it stood up through the floor. (Only what is seen: the ground he walks on is the same.)
  const four = [0, 1, 2, 3].map(() => new T.Plane()), cut = new Map(), swapped = new Map() // material -> its double with the hole; mesh -> its own material
  let holed = null
  const withHole = (mat) => {
    if (!cut.has(mat)) {
      const own = mat.clone()
      own.clippingPlanes = four
      own.clipIntersection = true // (only what lies inside all four)
      if (mat.normalScale) own.normalScale = mat.normalScale // (distance() goes on setting both)
      cut.set(mat, own)
    }
    return cut.get(mat)
  }
  function hole(shop) { // every frame: the shop he is in, or null
    if (shop !== holed) {
      for (const [m, mat] of swapped) m.material = mat
      swapped.clear()
      if ((holed = shop)) holePlanes(shop, four)
    }
    if (!shop) return
    const R = Math.hypot(shop.w, shop.d) / 2 + 128
    for (const t of tiles.values()) if (Math.abs(t.cx - shop.x) < R && Math.abs(t.cz - shop.z) < R)
      for (const m of t.meshes) if (!swapped.has(m)) swapped.set(m, m.material), (m.material = withHole(m.material))
  }
  // For ready.js: one mesh of each kind and its double.
  const kinds = () => { const seen = new Map(); for (const t of tiles.values()) for (const m of t.meshes) if (!swapped.has(m) && !seen.has(m.material)) seen.set(m.material, m); return [...seen].map(([mat, m]) => [m, withHole(mat)]) }
  return { group, meshes, update, showAll, sinkBase, hole, kinds, laying, get triangles() { return Math.round(triangles) }, labels: labels.length }
}
