// Graphics round (21 Dec 2026, R1 first step): the ground inside the walls is a city's, not a lawn. Packed earth in
// each quarter's own colour, worn paler along the streets and round the doors, with scrub where nobody walks. The
// Campus Martius, the great gardens, the steep hillsides and everything outside the walls stay green.
// One colour per corner of the land grid (baked once, bytes) and one small tiling texture; no extra draws.
import { city } from '../map/extent.js'
import { PLAN } from '../city/city-plan.js'
import { drain } from '../city/laying.js'
import * as T from 'three'
import { walls, segments, elevation, regionAt, near, water } from '../map/geography.js'
import { monuments } from '../landmarks/monuments.js'
import { streetLines } from '../city/world.js'
import { walls as terraceWalls, byWall } from './retaining.js'

export const GRASS = 0x94aa62
// Earth by region: tufa grey-brown, red pozzolana, river clay, pale travertine dust... so the quarters differ.
export const EARTH = {
  'Porta Capena': 0xd2ac74, // Appian dust
  Caelimontium: 0xb59a68, // brown tufa
  'Isis et Serapis': 0xc7a077,
  'Templum Pacis': 0xab8263, // the Subura: trodden dark
  Esquiliae: 0xc4865e, // red pozzolana
  'Alta Semita': 0xd2bb84, // dry ridge
  'Via Lata': 0xd9bf98, // pale road dust
  'Forum Romanum': 0xcfae86,
  'Circus Flaminius': 0xc2ae7c,
  Palatium: 0xc99f75,
  'Circus Maximus': 0xd2b081, // track sand
  'Piscina Publica': 0xc4a67d,
  Aventinus: 0xc8985f, // warm ochre
  'Trans Tiberim': 0xab9b7c, // river clay
}
export const WORN = 0xdcc197 // where feet go
const SCRUB = 0x9fa866
const ring = segments([walls[0]])
let row = NaN,
  crossings = []
export function within(x, z) {
  let inside = false
  // Asked along rows of one z (the land grid), so where the wall crosses that line is kept.
  if (z !== row) {
    row = z
    crossings = []
    for (const q of ring) if (q.z > z !== q.Z > z) crossings.push(((q.X - q.x) * (z - q.z)) / (q.Z - q.z) + q.x)
  }
  for (let i = 0; i < crossings.length; i++) if (x < crossings[i]) inside = !inside
  return inside
}
// Smooth value noise, the same every time.
const hash = (i, j) => {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z, size) {
  const u = x / size,
    v = z / size,
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    s = a * a * (3 - 2 * a),
    t = b * b * (3 - 2 * b)
  return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t
}
export const parks = [
  ...monuments.filter((m) => m.style === 'horti').map((m) => [m.x, m.z, Math.hypot(m.w, m.d) / 2 + 22]),
  [city(-224), city(-176), 70], // the Ara Martis and the drill ground
  [city(-240), city(-560), 130], // the Campus's north fields
]
export const park = (x, z) => {
  let g = 0
  for (let i = 0; i < parks.length; i++) { // (asked for every corner of the ground as it is laid: no lists are made or walked here)
    const o = parks[i], a = o[0], b = o[1], r = o[2]
    if (Math.abs(x - a) >= r + 25 || Math.abs(z - b) >= r + 25) continue
    const d = Math.hypot(x - a, z - b)
    if (d < r + 25) g = Math.max(g, Math.min(1, (r + 25 - d) / 25))
  }
  return g
}
const steep = (x, z) => Math.hypot(elevation(x + 4, z) - elevation(x - 4, z), elevation(x, z + 4) - elevation(x, z - 4)) / 8
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
// Colour of the ground at a point, into `out`.
const c1 = new T.Color(),
  c2 = new T.Color()
const cache = new Map()
const colour = (hex) => cache.get(hex) || (cache.set(hex, new T.Color(hex)), cache.get(hex))
export function town(x, z, region = regionAt(x, z)?.name, n = 0.5) {
  return within(x, z) || (region === 'Trans Tiberim' && (streetLines.nearestPoint(x, z, 30)?.d ?? 99) < 14 + n * 14)
}
export function groundColour(x, z, out = new T.Color()) {
  const n = noise(x, z, 38) * 0.6 + noise(x + 900, z, 13) * 0.4
  out.copy(colour(GRASS)).offsetHSL(0, 0, (n - 0.5) * 0.05)
  const region = regionAt(x, z)?.name
  // Across the river the town is a strip along its streets.
  if (!town(x, z, region, n)) return out
  c1.copy(colour(EARTH[region] ?? 0xc6a67c)).offsetHSL(0, 0, (noise(x, z + 700, 9) - 0.5) * 0.07)
  // (Further than 17 m only matters where scrub may grow.)
  const p = streetLines.nearestPoint(x, z, n > 0.42 ? 44 : 17),
    d = p ? p.d : 44
  // Worn along the streets; scrub creeping in beyond about 26 m from any of them.
  c1.lerp(colour(WORN), 0.55 * clamp(1 - (d - 4) / 13))
  // (In the bigger city the open ground lies close to the streets, between houses: green comes in patches from 4 m on.)
  const wild = Math.max(clamp((d - 20) / 22) * clamp((n - 0.42) * 5), PLAN ? 0.75 * clamp((d - 4) / 5) * clamp((noise(x, z, 9) * 0.7 + noise(x + 300, z, 4) * 0.3 - 0.45) * 5) : 0)
  c1.lerp(c2.copy(colour(SCRUB)), Math.max(wild * 0.8, clamp((steep(x, z) - 0.16) * 6)))
  c1.lerp(out, Math.max(park(x, z) * (0.55 + 0.45 * clamp((n - 0.3) * 4)), near(water, x, z, 30) ? 0.45 * clamp((n - 0.3) * 4) : 0))
  return out.copy(c1)
}
// The bank a cliff stands before is bare rock: its face lies in folds, and grass would show between them.
const ROCK = [0x6c543c, 0x7d5a40, 0x5f4731].map((hex) => new T.Color(hex)), LOT = 24
let cliffs = null
const lot = (x, z) => Math.floor(x / LOT) * 4096 + Math.floor(z / LOT)
export function cliffAt(x, z) {
  if (!cliffs) {
    cliffs = new Map()
    for (const w of terraceWalls) if (w.rock) for (const q of w.segs) {
      const lots = new Set()
      for (let t = 0; t <= q.l + 4; t += 4) for (const [a, b] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) lots.add(lot(q.x + q.dx * Math.min(t, q.l) + a, q.z + q.dz * Math.min(t, q.l) + b))
      for (const k of lots) cliffs.set(k, [...(cliffs.get(k) || []), q])
    }
  }
  const list = cliffs.get(lot(x, z))
  if (!list) return false
  for (let i = 0; i < list.length; i++) { const at = byWall(list[i], x, z); if (at && at.back > 0.1 && at.back < 3.3) return true }
  return false
}
// The land grid's colours as bytes, linear like every other vertex colour.
export const paintGround = (geometry, dx = 0, dz = 0) => drain(paintWork(geometry, dx, dz))
// The same for level ground on a cliff's top: it is what grows there, not the rock beneath.
export const paintTop = (geometry) => drain(paintWork(geometry, 0, 0, 1200, false))
// The same in steps, so many corners at a time.
export function* paintWork(geometry, dx = 0, dz = 0, step = 1200, bare = true) {
  const p = geometry.attributes.position,
    out = new Uint8Array(p.count * 4),
    c = new T.Color()
  for (let i = 0; i < p.count; i++) {
    if (i % step === step - 1) yield
    const x = p.getX(i) + dx, z = p.getZ(i) + dz
    if (bare && cliffAt(x, z)) c.copy(ROCK[Math.floor(hash(Math.round(x * 2), Math.round(z * 2)) * 3)])
    else groundColour(x, z, c)
    out[i * 4] = Math.max(0, Math.min(255, c.r * 255 + 0.5))
    out[i * 4 + 1] = Math.max(0, Math.min(255, c.g * 255 + 0.5))
    out[i * 4 + 2] = Math.max(0, Math.min(255, c.b * 255 + 0.5))
  }
  geometry.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(out, 4), 3, 0, true))
}
// Trodden earth: soft mottling, grit and a few pebbles, near white so it only tints the colour under it.
export function soil(size = 512) {
  if (typeof document === 'undefined') return new T.Texture()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')
  c.fillStyle = '#f3efe8'
  c.fillRect(0, 0, size, size)
  const rnd = (i, k) => hash(i * 7 + 3, k * 13 + 5)
  // Every mark is drawn at its wrapped places too, so the tile has no seam.
  const mark = (x, y, rx, ry, a, style) => {
    c.fillStyle = style
    for (const ox of [-size, 0, size])
      for (const oy of [-size, 0, size]) {
        if (x + ox < -rx * 2 || x + ox > size + rx * 2 || y + oy < -rx * 2 || y + oy > size + rx * 2) continue
        c.beginPath()
        c.ellipse(x + ox, y + oy, rx, ry, a, 0, 7)
        c.fill()
      }
  }
  for (let i = 0; i < 90; i++) mark(rnd(i, 1) * size, rnd(i, 2) * size, 18 + rnd(i, 3) * 46, 10 + rnd(i, 4) * 26, rnd(i, 5) * 3, i % 2 ? 'rgba(255,255,250,.13)' : 'rgba(150,120,90,.055)')
  for (let i = 0; i < 1500; i++) mark(rnd(i, 6) * size, rnd(i, 7) * size, 0.7 + rnd(i, 8) * 1.2, 0.6 + rnd(i, 9) * 0.8, rnd(i, 10) * 3, i % 3 ? 'rgba(110,85,62,.20)' : 'rgba(255,255,255,.5)')
  for (let i = 0; i < 60; i++) {
    const x = rnd(i, 11) * size, y = rnd(i, 12) * size, r = 2 + rnd(i, 13) * 2.6
    mark(x + 1, y + 1.4, r, r * 0.7, 0.4, 'rgba(90,68,50,.35)')
    mark(x, y, r, r * 0.7, 0.4, 'rgba(226,214,196,.95)')
  }
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 2
  return t
}
export const TILE = 14 // metres
