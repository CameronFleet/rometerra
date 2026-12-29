// The bigger city's map, painted (map 2 only): plaster ground, ink outlines, buildings as small pictures seen from the
// south at an angle, like an old road map. Everything is drawn from the city's own data at the size the view asks for:
// nothing here is a picture file. `paint` works in steps so that a big view can be painted over several frames.
import { PLAN } from '../city/city-plan.js'
import { objects, walkable } from '../city/world.js'
import { small as plots, inSmall } from '../terrain/small-gardens.js'
import { contour, river, walls, servian, gates, decks, island, aqueducts } from './geography.js'
import { GRID } from './extent.js'
import { viae } from './viae.js'
import { shrines } from '../landmarks/monuments.js'
import { parks } from '../terrain/ground.js'
import { greats } from '../landmarks/great.js'
import { ON as SEATED } from '../arena/ludus.js'
import { small, built, standing, reachOf, GREATEST, growth, FAR, NEAR } from './atlas-names.js'

export const INK = '#3a2215', PAPER = '#eadbb2', TEAL = '#2f7a80'
const DARK_LEAF = '#4a6436'
const WALL = '#f7ecd3', SHADE = '#d8c096', ROOF = '#bd4f2f', DARK = '#8f3522', OCHRE = '#dda545', STONE = '#fbf5e6', GREEN = '#7f9455', LEAF = '#5f7a43', WATER = '#69adab'
export const RISE = 0.62, K = RISE // how much a metre of height shows beside a metre of ground
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mixed = new Map()
export function mix(a, b, t) {
  const key = a + b + t
  if (!mixed.has(key)) {
    const p = rgb(a), q = rgb(b)
    mixed.set(key, '#' + p.map((n, i) => Math.round(n + (q[i] - n) * t).toString(16).padStart(2, '0')).join(''))
  }
  return mixed.get(key)
}
const noise = (n) => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1

// ---- The ground: the hills as they are, shaded from the north-west ----
let shape = null
const STEP = 5
function relief() {
  if (shape) return shape
  const w = Math.floor(GRID.width / STEP), h = Math.floor(GRID.height / STEP), cv = document.createElement('canvas'), at = (i, j) => contour[Math.min(GRID.height - 1, Math.max(0, j) * STEP) * GRID.width + Math.min(GRID.width - 1, Math.max(0, i) * STEP)] * GRID.step
  cv.width = w
  cv.height = h
  const c = cv.getContext('2d'), img = c.createImageData(w, h), D = img.data, strokes = [], metre = STEP * GRID.pitch
  for (let j = 0, n = 0; j < h; j++)
    for (let i = 0; i < w; i++, n += 4) {
      const y = at(i, j), gx = (at(i + 1, j) - at(i - 1, j)) / 2 / metre, gz = (at(i, j + 1) - at(i, j - 1)) / 2 / metre
      const light = Math.max(-1, Math.min(1, (gx + gz * 1.1) * 5.5)), high = Math.min(1, y / 24)
      // Low ground stays plaster; high ground warms to ochre, its south-east sides go brown and the others pale.
      const t = Math.max(0, -light), l = Math.max(0, light)
      D[n] = 180 - 52 * t + 79 * l * 0.9
      D[n + 1] = 134 - 48 * t + 110 * l * 0.9
      D[n + 2] = 72 - 24 * t + 120 * l * 0.9
      D[n + 3] = 255 * Math.min(0.6, high * 0.4 + t * 0.26 + l * 0.3)
      const steep = Math.hypot(gx, gz)
      if (steep > 0.1 && (i + j * 2) % 3 === 0) strokes.push([(i + noise(n)) * metre - GRID.col * GRID.pitch, (j + noise(n + 1)) * metre - GRID.row * GRID.pitch, -gx / steep, -gz / steep, Math.min(1, steep * 3)])
    }
  c.putImageData(img, 0, 0)
  return (shape = { cv, strokes, x: -GRID.col * GRID.pitch, z: -GRID.row * GRID.pitch, w: w * metre, h: h * metre })
}
let grain = null
// The plaster's own flecks, one small tile over everything.
function flecks() {
  if (grain) return grain
  const cv = document.createElement('canvas')
  cv.width = cv.height = 128
  const c = cv.getContext('2d')
  for (let i = 0; i < 260; i++) {
    c.fillStyle = i % 3 ? '#7a532a' : '#fffaf0'
    c.globalAlpha = 0.05 + noise(i) * 0.09
    c.beginPath()
    c.ellipse(noise(i + 0.3) * 128, noise(i + 0.6) * 128, 0.5 + noise(i + 0.8) * 2.4, 0.4 + noise(i + 0.1), noise(i) * 3, 0, 7)
    c.fill()
  }
  return (grain = cv)
}
const path = (c, pts, X, Y) => {
  c.beginPath()
  for (const [x, z] of pts) c.lineTo(X(x), Y(z))
}

// ---- One building ----
// Drawn from its south edge up, so that it always stands on its own plot. `grow` makes it bigger than life (the
// greatest places, when the whole city is on the screen); `pale` washes it out (not been there yet).
function pencil(c, m, o, grow, pale) {
  const yaw = o.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), S = m.scale * grow, south = reachOf(o)[1]
  const X = m.hw + (o.x - m.x) * m.scale, Y = m.hh + (o.z + south - m.z) * m.scale
  const P = (u, v, y = 0) => [X + (u * cs + v * sn) * S, Y + (-u * sn + v * cs - south) * S - y * S * K]
  const col = pale ? (h) => mix(h, PAPER, 0.3) : (h) => h, ink = pale ? mix(INK, PAPER, 0.2) : INK
  const lw = Math.max(0.7 * m.dpr, Math.min(1.5 * m.dpr, 0.32 * S))
  c.lineJoin = c.lineCap = 'round'
  const poly = (pts, fill, stroke = 1) => {
    c.beginPath()
    for (const p of pts) c.lineTo(p[0], p[1])
    c.closePath()
    if (fill) (c.fillStyle = col(fill)), c.fill()
    if (stroke) (c.strokeStyle = ink), (c.lineWidth = lw * stroke), c.stroke()
  }
  const line = (pts, w, color = null) => {
    c.beginPath()
    for (const p of pts) c.lineTo(p[0], p[1])
    c.strokeStyle = color ? col(color) : ink
    c.lineWidth = w
    c.stroke()
  }
  const faces = (nu, nv) => -nu * sn + nv * cs, lit = (nu, nv) => nu * cs + nv * sn
  const corners = (a, b, d, e) => [[a, d], [b, d], [b, e], [a, e]], normals = [[0, -1], [1, 0], [0, 1], [-1, 0]]
  // Walls that face us, then the top.
  const block = (a, b, d, e, y0, y1, wall = WALL, top = ROOF, stroke = 1) => {
    const q = corners(a, b, d, e)
    for (let i = 0; i < 4; i++) {
      const f = faces(...normals[i])
      if (f < 0.02) continue
      const [p, r] = [q[i], q[(i + 1) % 4]]
      poly([P(...p, y0), P(...r, y0), P(...r, y1), P(...p, y1)], lit(...normals[i]) > 0.25 ? mix(wall, '#8a5a36', 0.28) : wall, stroke)
    }
    if (top) poly(q.map((p) => P(...p, y1)), top, stroke)
  }
  // A pitched roof with its ridge along u or along v.
  const roof = (a, b, d, e, y, h, along, color = ROOF, stroke = 1) => {
    const mid = along === 'v' ? [[(a + b) / 2, d], [(a + b) / 2, e]] : [[a, (d + e) / 2], [b, (d + e) / 2]], q = corners(a, b, d, e)
    const sides = along === 'v' ? [[[q[1], q[2], mid[1], mid[0]], [1, 0]], [[q[3], q[0], mid[0], mid[1]], [-1, 0]]] : [[[q[0], q[1], mid[1], mid[0]], [0, -1]], [[q[2], q[3], mid[0], mid[1]], [0, 1]]]
    const ends = along === 'v' ? [[[q[2], q[3], mid[1]], [0, 1]], [[q[0], q[1], mid[0]], [0, -1]]] : [[[q[1], q[2], mid[1]], [1, 0]], [[q[3], q[0], mid[0]], [-1, 0]]]
    sides.sort((i, j) => faces(...i[1]) - faces(...j[1]))
    const slope = ([pts, n]) => poly(pts.map((p) => P(...p, mid.includes(p) ? y + h : y)), lit(...n) > 0.1 || faces(...n) > 0.9 ? mix(color, DARK, 0.45) : color, stroke)
    slope(sides[0])
    for (const [pts, n] of ends) if (faces(...n) > 0.02) poly(pts.map((p) => P(...p, mid.includes(p) ? y + h : y)), STONE, stroke)
    slope(sides[1])
  }
  const ring = (u, v, ru, rv, y, from = 0, to = Math.PI * 2, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return P(u + ru * Math.cos(a), v + rv * Math.sin(a), y) })
  const oval = (u, v, ru, rv, y, fill, stroke = 1) => poly(ring(u, v, ru, rv, y), fill, stroke)
  // A round wall: the half that faces us, with its rows of arches, then the top.
  const drum = (u, v, ru, rv, y0, y1, wall = WALL, top = STONE, rows = 0) => {
    const n = 48, near = []
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / n) * Math.PI * 2, f = faces(Math.cos(a) / ru, Math.sin(a) / rv)
      if (f > 0) near.push(a)
      else if (near.length > n * 0.4) break
      else near.length = 0
    }
    const pt = (a, y) => P(u + ru * Math.cos(a), v + rv * Math.sin(a), y)
    poly([...near.map((a) => pt(a, y0)), ...near.toReversed().map((a) => pt(a, y1))], wall)
    if (rows) for (let r = 0; r < rows; r++) {
      const h = (y1 - y0) / rows, a = y0 + h * r
      if (r) line(near.map((q) => pt(q, a)), lw)
      if (h * S * K > 3.2 * m.dpr) for (let i = 1; i < near.length - 1; i += 2) { const [x, y] = pt(near[i], a + h * 0.18), [, t] = pt(near[i], a + h * 0.78); line([[x, y], [x, t]], Math.max(lw, S * ru * 0.045), DARK) }
    }
    if (top) oval(u, v, ru, rv, y1, top)
  }
  const dome = (u, v, r, y, h, color = '#c98d5c') => {
    oval(u, v, r, r, y, mix(color, DARK, 0.3))
    oval(u, v, r * 0.86, r * 0.86, y + h * 0.45, color, 0)
    oval(u, v, r * 0.6, r * 0.6, y + h * 0.8, mix(color, STONE, 0.35), 0)
  }
  const columns = (a, d, b, e, y0, y1, gap = 4) => {
    const l = Math.hypot(b - a, e - d), n = Math.max(2, Math.min(Math.round(l / gap), Math.floor((l * S) / (3.4 * m.dpr)))), w = Math.max(1.4 * m.dpr, 1.1 * S)
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n, v = d + ((e - d) * i) / n
      line([P(u, v, y0), P(u, v, y1)], w + lw * 1.4)
      line([P(u, v, y0), P(u, v, y1)], w, STONE)
    }
  }
  const tree = (u, v, r = 3, y = 0, color = GREEN) => { const [x, z] = P(u, v, y + r); blob(c, x, z, r * S, col(color), ink, lw * 0.8) }
  return { P, S, poly, line, block, roof, ring, oval, drum, dome, columns, tree, faces, lw, col, ink }
}
function blob(c, x, y, r, fill, ink, lw) {
  c.beginPath()
  c.ellipse(x, y, r, r * 0.92, 0, 0, 7)
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = ink
  c.lineWidth = lw
  c.stroke()
}
// A temple: steps, a front of columns, a pitched roof. (a, b, d, e: its plot; its front is at e.)
function temple(q, a, b, d, e, tall) {
  const w = b - a, porch = d + (e - d) * 0.68, back = q.faces(0, 1) < 0
  q.block(a, b, d, e, 0, 1.6, STONE, STONE)
  const cella = () => q.block(a + w * 0.1, b - w * 0.1, d + 1, porch, 1.6, tall, WALL, null)
  const front = () => q.columns(a + w * 0.08, e - w * 0.08, b - w * 0.08, e - w * 0.08, 1.6, tall, w / 5)
  back ? (front(), cella()) : (cella(), front())
  q.roof(a, b, d, e, tall, w * 0.3, 'v')
}
// A square court with covered walks round it.
function court(q, w, d, { wide = Math.min(8, Math.min(w, d) * 0.16), tall = 7, floor = '#f3e6c6', inside } = {}) {
  const a = w / 2, b = d / 2
  q.poly([q.P(-a, -b), q.P(a, -b), q.P(a, b), q.P(-a, b)], floor)
  const runs = [[[-a, a, -b, -b + wide], 'u', [0, -1]], [[-a, -a + wide, -b, b], 'v', [-1, 0]], [[a - wide, a, -b, b], 'v', [1, 0]], [[-a, a, b - wide, b], 'u', [0, 1]]].sort((i, j) => q.faces(...i[2]) - q.faces(...j[2]))
  const one = ([r, along]) => (q.block(...r, 0, tall, WALL, null), q.roof(...r, tall, wide * 0.32, along))
  one(runs[0]), one(runs[1])
  inside?.()
  one(runs[2]), one(runs[3])
}
const PICTURES = {
  temple: (q, w, d, o) => temple(q, -w / 2, w / 2, -d / 2, d / 2, Math.min(o.tall, w * 0.62)),
  court: (q, w, d) => court(q, w, d),
  basilica(q, w, d) {
    const a = w / 2, b = d / 2, long = w > d, t = Math.min(w, d) * 0.22
    q.block(-a, a, -b, b, 0, 9, WALL, ROOF)
    q.block(-a + t, a - t, -b + t, b - t, 9, 14, WALL, null)
    q.roof(-a + t, a - t, -b + t, b - t, 14, t * 0.9, long ? 'u' : 'v')
    q.columns(-a, b, a, b, 0, 9, 5)
  },
  forum(q, w, d, o) {
    // The temple at the far end from its door, and a garden or a rider in the court.
    court(q, w, d, {
      inside() {
        const n = Math.min(w, d)
        if (o.kind === 'peace') {
          for (const i of [-1, 0, 1]) q.poly([q.P(i * w * 0.2 - w * 0.06, -d * 0.12), q.P(i * w * 0.2 + w * 0.06, -d * 0.12), q.P(i * w * 0.2 + w * 0.06, d * 0.3), q.P(i * w * 0.2 - w * 0.06, d * 0.3)], GREEN)
          temple(q, -w * 0.17, w * 0.17, -d / 2, -d * 0.2, 13)
        } else if (d >= w) temple(q, -n * 0.24, n * 0.24, -d / 2 + 1, -d / 2 + Math.max(n * 0.62, d * 0.3), 14), q.block(-1.5, 1.5, d * 0.12, d * 0.12 + 5, 0, 4, STONE, OCHRE)
        else temple(q, -n * 0.22, n * 0.22, -d / 2 + 1, d * 0.06, 14)
      },
    })
  },
  // The Column: a tall marble shaft on its base, the story winding up it, and the emperor in bronze on top.
  pillar(q) {
    q.block(-2.6, 2.6, -2.6, 2.6, 0, 6, STONE, STONE)
    q.drum(0, 0, 1.7, 1.7, 6, 32, STONE, null)
    for (let y = 8.5; y < 31; y += 3.4) q.line([q.P(-1.7, 0.6, y), q.P(1.7, 0.6, y + 2)], Math.max(q.lw * 0.8, 0.5 * q.S), DARK)
    q.block(-2.4, 2.4, -2.4, 2.4, 32, 33.6, STONE, STONE)
    q.drum(0, 0, 0.9, 0.9, 33.6, 39, OCHRE, OCHRE)
  },
  // The great hall, and behind it the Column's court between the two libraries.
  ulpia(q, w, d) {
    const a = w / 2, b = d / 2, line = b - d * 0.52
    q.poly([q.P(-a * 0.62, -b), q.P(a * 0.62, -b), q.P(a * 0.62, line), q.P(-a * 0.62, line)], '#f3e6c6')
    for (const e of [-1, 1]) q.block(e < 0 ? -a * 0.62 : a * 0.26, e < 0 ? -a * 0.26 : a * 0.62, -b + 4, line - 2, 0, 12, WALL, null), q.roof(e < 0 ? -a * 0.62 : a * 0.26, e < 0 ? -a * 0.26 : a * 0.62, -b + 4, line - 2, 12, 5, 'v')
    q.block(-a, a, line, b, 0, 11, WALL, ROOF)
    q.block(-a + 9, a - 9, line + 9, b - 9, 11, 19, WALL, null)
    q.roof(-a + 9, a - 9, line + 9, b - 9, 19, 6, 'u')
    q.columns(-a, b, a, b, 0, 11, 6)
  },
  arch(q, w, d) {
    const a = w / 2, b = d / 2, h = Math.min(17, w * 0.95), many = w > 18
    q.block(-a, a, -b, b, 0, h, WALL, STONE)
    const v = q.faces(0, 1) > 0 ? b : -b
    for (const [u, r, t] of many ? [[0, 2.8, 0.62], [-w * 0.32, 1.6, 0.42], [w * 0.32, 1.6, 0.42]] : [[0, 2.7, 0.62]]) q.line([q.P(u, v, 0.4), q.P(u, v, h * t)], Math.max(q.lw * 1.6, r * 2 * q.S * 0.8), DARK)
  },
  arena(q, w, d, o) {
    const a = w / 2, b = d / 2, h = Math.min(46, Math.max(12, o.tall))
    q.drum(0, 0, a, b, 0, h, WALL, STONE, h > 30 ? 4 : 2)
    q.oval(0, 0, a * 0.9, b * 0.89, h * 0.96, '#e7cfa0')
    q.oval(0, 0, a * 0.76, b * 0.73, h * 0.72, '#d9b077')
    q.oval(0, 0, a * 0.62, b * 0.56, h * 0.5, '#e7cfa0')
    q.oval(0, 0, a * 0.47, b * 0.38, h * 0.36, OCHRE)
  },
  // The Ludus Magnus: the same arena, inside its square court. It touches the walls in the middle of each side.
  school(q, w, d, o) {
    const a = w / 2, b = d / 2, g = 3.2
    q.poly([q.P(-a, -b), q.P(a, -b), q.P(a, b), q.P(-a, b)], '#f3e6c6')
    for (const r of [[-a, a, -b, -b + g], [-a, -a + g, -b, b], [a - g, a, -b, b], [-a, a, b - g, b]]) q.block(...r, 0, 4.4)
    PICTURES.arena(q, w, d, o)
  },
  theatre(q, w, d, o) {
    // Seats in a half circle, the stage building across it.
    const a = w / 2, h = Math.min(30, o.tall), half = (r, y) => q.ring(0, d * 0.12, a * r, d * 0.62 * r, y, Math.PI, Math.PI * 2, 24)
    const stage = () => (q.block(-a, a, d * 0.14, d / 2, 0, h * 0.8, WALL, null), q.roof(-a, a, d * 0.14, d / 2, h * 0.8, 4, 'u'))
    const seats = () => {
      const outer = half(1, 0), top = half(1, h)
      q.poly([...outer, ...top.toReversed()], WALL, 0)
      for (let i = 0; i < outer.length; i++) q.line([outer[i], top[i]], i % 3 ? q.lw * 0.5 : q.lw)
      for (const [i, r] of [1, 0.84, 0.68, 0.52].entries()) q.poly(half(r, h * (1 - i * 0.24)), i % 2 ? '#d9b077' : '#ecd9ae')
      q.poly(half(0.36, 1), OCHRE)
    }
    q.faces(0, 1) < 0 ? (stage(), seats()) : (seats(), stage())
  },
  circus(q, w, d) {
    // One long track with round ends, seats all about it, and the spine down the middle.
    const long = w > d, L = Math.max(w, d) / 2, R = Math.min(w, d) / 2
    const track = (r, y) => { const l = L - R; const out = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 14; out.push([l + r * Math.cos(a), r * Math.sin(a)]) } for (let i = 0; i <= 14; i++) { const a = Math.PI / 2 + (Math.PI * i) / 14; out.push([-l + r * Math.cos(a), r * Math.sin(a)]) } return out.map(([p, s]) => (long ? q.P(p, s, y) : q.P(s, p, y))) }
    const foot = track(R, 0), top = track(R, 10)
    for (let i = 0; i < foot.length; i++) { const j = (i + 1) % foot.length; q.poly([foot[i], foot[j], top[j], top[i]], WALL, 0.5) }
    q.poly(top, '#ecd9ae')
    q.poly(track(R * 0.84, 7), '#d9b077')
    q.poly(track(R * 0.62, 2), '#e9bd72')
    const s = (L - R) * 0.86
    long ? q.block(-s, s, -R * 0.07, R * 0.07, 0, 3, STONE, ROOF) : q.block(-R * 0.07, R * 0.07, -s, s, 0, 3, STONE, ROOF)
    q.block(-1.8, 1.8, -1.8, 1.8, 3, 24, STONE, OCHRE)
  },
  baths(q, w, d) {
    // A walled garden round the great halls: vaults, and a dome over the hot room.
    const a = w / 2, b = d / 2
    q.poly([q.P(-a, -b), q.P(a, -b), q.P(a, b), q.P(-a, b)], mix(GREEN, PAPER, 0.35))
    q.block(-a, a, -b, -b + 5, 0, 7, WALL, ROOF)
    for (const s of [-1, 1]) q.block(s < 0 ? -a : a - 5, s < 0 ? -a + 5 : a, -b, b, 0, 7, WALL, ROOF)
    const u = a * 0.66, v = b * 0.42, n = Math.min(u, v)
    for (const [i, j] of [[-0.85, -0.7], [0, -0.75], [0.85, -0.7]]) q.tree(a * i, b * j, n * 0.13)
    q.block(-u, u, -v, v, 0, 16, WALL, ROOF)
    for (const i of [-1, 0, 1]) q.block(i * u * 0.56 - u * 0.2, i * u * 0.56 + u * 0.2, -v * 0.6, v * 0.25, 16, 22, WALL, null), q.roof(i * u * 0.56 - u * 0.2, i * u * 0.56 + u * 0.2, -v * 0.6, v * 0.25, 22, u * 0.12, 'v')
    q.drum(0, v * 0.75, n * 0.5, n * 0.5, 8, 20, WALL, null)
    q.dome(0, v * 0.75, n * 0.52, 20, n * 0.36)
    for (const i of [-0.8, 0.8]) q.tree(a * i, b * 0.72, n * 0.13)
  },
  pantheon(q, w, d) {
    const r = Math.min(w, d * 0.7) / 2, v = -d / 2 + r, front = d / 2, away = q.faces(0, 1) < 0
    const round = () => {
      q.drum(0, v, r, r, 0, 22, WALL, '#d9b98a', 2)
      q.dome(0, v, r * 0.86, 24, r * 0.8, '#cfa36c')
      q.oval(0, v, r * 0.17, r * 0.17, 24 + r * 0.7, INK)
    }
    const porch = () => temple(q, -r * 0.78, r * 0.78, v + r * 0.7, front, 17)
    away ? (porch(), round()) : (round(), porch())
  },
  tomb(q, w, d) {
    const r = Math.min(w, d) / 2
    q.block(-r, r, -r, r, 0, 10, WALL, STONE)
    q.drum(0, 0, r * 0.8, r * 0.8, 10, 26, WALL, GREEN, 1)
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i * Math.PI) / 6; q.tree(r * 0.6 * Math.cos(a), r * 0.5 * Math.sin(a), r * 0.13, 26, LEAF) }
    q.drum(0, 0, r * 0.32, r * 0.32, 26, 38, STONE, OCHRE, 1)
    for (let i = 0; i < 4; i++) { const a = 0.4 + (i * Math.PI) / 5; q.tree(r * 0.62 * Math.cos(a), r * 0.5 * Math.sin(a), r * 0.13, 26, LEAF) }
  },
  camp(q, w, d) {
    const a = w / 2, b = d / 2
    q.block(-a, a, -b, b, 0, 9, '#c98a62', '#e9d6a8')
    for (let j = 0; j < 5; j++) for (const s of [-1, 1]) { const v = -b * 0.72 + (j * b * 1.44) / 4.6, u = s * a * 0.46; q.block(u - a * 0.34, u + a * 0.34, v, v + b * 0.17, 9, 14, WALL, null); q.roof(u - a * 0.34, u + a * 0.34, v, v + b * 0.17, 14, b * 0.07, 'u') }
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]]) q.block(i * a * 0.94 - a * 0.07, i * a * 0.94 + a * 0.07, j * b * 0.94 - b * 0.07, j * b * 0.94 + b * 0.07, 6, 18, '#c98a62', DARK)
  },
  palace(q, w, d) {
    const a = w / 2, b = d / 2
    q.block(-a, a, -b, b, 0, 10, WALL, '#f0dfb8')
    for (const [u, v, x, y, h] of [[-0.55, -0.5, 0.38, 0.4, 14], [0.45, -0.55, 0.48, 0.32, 18], [-0.5, 0.45, 0.42, 0.42, 12], [0.5, 0.4, 0.36, 0.48, 16]]) q.block((u - x) * a, (u + x) * a, (v - y) * b, (v + y) * b, 10, 10 + h, WALL, null), q.roof((u - x) * a, (u + x) * a, (v - y) * b, (v + y) * b, 10 + h, 6, x > y ? 'u' : 'v')
    q.poly([q.P(-a * 0.08, -b * 0.1, 10), q.P(a * 0.1, -b * 0.1, 10), q.P(a * 0.1, b * 0.8, 10), q.P(-a * 0.08, b * 0.8, 10)], WATER)
  },
  stores(q, w, d) {
    const long = w > d, n = Math.max(2, Math.min(6, Math.round(Math.min(w, d) / 11))), a = w / 2, b = d / 2
    for (let i = 0; i < n; i++) { const t = i / n, r = long ? [-a, a, -b + t * d, -b + (t + 1 / n) * d] : [-a + t * w, -a + (t + 1 / n) * w, -b, b]; q.block(...r, 0, 9, WALL, null), q.roof(...r, 9, (long ? d : w) / n / 3, long ? 'u' : 'v') }
  },
  garden(q, w, d, o) {
    const a = w / 2, b = d / 2
    if (o.landmark?.laid) return laidOut(q, a, b, o.landmark.laid)
    q.poly([q.P(-a, -b), q.P(a, -b), q.P(a, b), q.P(-a, b)], mix(GREEN, PAPER, 0.25))
    for (const i of [-1, 1]) for (const j of [-1, 1]) q.poly([q.P((i * 0.5 - 0.34) * a, (j * 0.5 - 0.32) * b), q.P((i * 0.5 + 0.34) * a, (j * 0.5 - 0.32) * b), q.P((i * 0.5 + 0.34) * a, (j * 0.5 + 0.32) * b), q.P((i * 0.5 - 0.34) * a, (j * 0.5 + 0.32) * b)], GREEN, 0.7)
    const list = [[-0.8, -0.75], [-0.3, -0.8], [0.35, -0.72], [0.85, -0.7], [-0.85, 0.05], [0.82, 0.1], [-0.6, 0.72], [0.6, 0.75], [0.1, 0.8]]
    for (const [i, j] of list.slice(0, 4)) q.tree(i * a, j * b, Math.min(a, b) * 0.15, 0, LEAF)
    q.block(-a * 0.13, a * 0.13, -b * 0.2, b * 0.2, 0, 9, WALL, null), q.roof(-a * 0.13, a * 0.13, -b * 0.2, b * 0.2, 9, 4, 'u')
    for (const [i, j] of list.slice(4)) q.tree(i * a, j * b, Math.min(a, b) * 0.15, 0, LEAF)
  },
  basin(q, w, d) {
    q.block(-w / 2, w / 2, -d / 2, d / 2, 0, 6, WALL, STONE)
    q.oval(0, 0, w * 0.43, d * 0.41, 6, WATER)
    ship(q, -w * 0.12, -d * 0.05, w * 0.16)
    ship(q, w * 0.16, d * 0.1, w * 0.13)
  },
  round(q, w, d) {
    const r = Math.min(w, d) / 2
    q.drum(0, 0, r, r, 0, 1.4, STONE, STONE)
    q.drum(0, 0, r * 0.62, r * 0.62, 1.4, r * 1.2, WALL, null)
    for (let i = 0; i < 9; i++) { const a = (i * Math.PI) / 8 - (0), u = r * 0.86 * Math.cos(a), v = r * 0.86 * Math.sin(a); if (q.faces(Math.cos(a), Math.sin(a)) > -0.1) q.columns(u, v, u + 0.01, v, 1.4, r * 1.2) }
    q.dome(0, 0, r * 0.98, r * 1.2, r * 0.6, ROOF)
  },
  arcade(q, w, d, o) {
    const a = w / 2, b = d / 2, h = Math.min(20, o.tall)
    q.block(-a, a, -b, b, 0, h, WALL, null)
    const v = q.faces(0, 1) > 0 ? b : -b, n = Math.max(4, Math.round(w / 7))
    if ((w / n) * q.S > 5) for (let i = 0; i < n; i++) { const u = -a + ((i + 0.5) * w) / n; q.line([q.P(u, v, h * 0.45), q.P(u, v, h * 0.82)], (w / n) * q.S * 0.5, DARK) }
    q.roof(-a, a, -b, b, h, d * 0.28, 'u')
  },
  hall(q, w, d, o) {
    const long = w > d * 1.15
    q.block(-w / 2, w / 2, -d / 2, d / 2, 0, o.tall, WALL, null)
    q.roof(-w / 2, w / 2, -d / 2, d / 2, o.tall, Math.min(w, d) * 0.28, long ? 'u' : 'v')
  },
  cypresses(q, w, d) {
    q.block(-w * 0.2, w * 0.2, -d * 0.2, d * 0.2, 0, 6, STONE, null), q.roof(-w * 0.2, w * 0.2, -d * 0.2, d * 0.2, 6, 3, 'u')
    for (const i of [-1, 1]) for (let j = 0; j < 3; j++) q.tree(i * w * 0.36, 0, 2.6 - j * 0.6, j * 3.4, LEAF)
  },
  farm(q, w, d) {
    q.poly([q.P(-w / 2, -d / 2), q.P(w / 2, -d / 2), q.P(w / 2, d / 2), q.P(-w / 2, d / 2)], mix(GREEN, PAPER, 0.45))
    for (const i of [-0.4, -0.14, 0.12, 0.38]) q.tree(i * w, -d * 0.36, 2.6, 0, '#8d9a62')
    q.block(-w * 0.3, w * 0.12, -d * 0.12, d * 0.3, 0, 6, WALL, null), q.roof(-w * 0.3, w * 0.12, -d * 0.12, d * 0.3, 6, 3.4, 'u')
    for (const i of [0.24, 0.42]) q.tree(i * w, d * 0.22, 2.6, 0, '#8d9a62')
  },
  shore() {}, // the island is drawn with the river
  pool(q, w, d) { q.block(-w / 2, w / 2, -d / 2, d / 2, 0, 1.2, STONE, WATER) },
  platform(q, w, d) { q.block(-w / 2, w / 2, -d / 2, d / 2, 0, 3, STONE, STONE), q.columns(-w / 2 + 1, -d / 2 + 0.6, w / 2 - 1, -d / 2 + 0.6, 3, 8, 3) },
}
function ship(q, u, v, l) {
  const pts = [[-1, 0], [-0.7, 0.28], [0.6, 0.28], [1, 0], [0.6, -0.28], [-0.7, -0.28]].map(([a, b]) => q.P(u + (a * l) / 2, v + (b * l) / 2, 6))
  q.poly(pts, '#9a5a34')
}
// A garden as it is laid out (gardens.js): its ways, water, terraces, roofs and tallest trees, from the back to the front.
function laidOut(q, a, b, G) {
  const flat = ([x0, x1, z0, z1], y, color, line = 0) => q.poly([q.P(x0, z0, y), q.P(x1, z0, y), q.P(x1, z1, y), q.P(x0, z1, y)], color, line), green = mix(GREEN, PAPER, 0.12)
  for (const l of G.paths) l.slice(1).forEach((p, i) => { const [x, z] = l[i], n = Math.hypot(p[0] - x, p[1] - z) || 1, nx = ((p[1] - z) / n) * G.half, nz = (-(p[0] - x) / n) * G.half; q.poly([q.P(x - nx, z - nz), q.P(x + nx, z + nz), q.P(p[0] + nx, p[1] + nz), q.P(p[0] - nx, p[1] - nz)], '#efdcae', 0) })
  flat([-a, a, -b, b], 0, green, 1)
  for (const f of [...G.floors].sort((m, n) => m[4] - n[4])) q.block(...f.slice(0, 4), 0, f[4], STONE, green)
  for (const { box, y, water, green: grass } of G.grounds) flat(box, y, water ? WATER : grass ? green : '#efdcae', water ? 0.8 : 0)
  if (G.curve) { const { x, half, z0, z1, deep, y } = G.curve, R = (half * half + deep * deep) / (2 * deep), n = 14; for (let i = 0; i < n; i++) { const u = -half + (2 * half * i) / n, w = (2 * half) / n, at = z1 - deep + R - Math.sqrt(R * R - (u + w / 2) ** 2); flat([x + u, x + u + w, z0, at + 3], 0, WATER); q.block(x + u, x + u + w, z0 - 0.5, at, 0, y, i % 2 ? STONE : WALL, green, 0) } }
  for (const t of [...[...G.roofs, ...G.tops].map((r) => ({ ...r, roof: r.roof || 1 })), ...G.trees].sort((m, n) => m.z - n.z)) {
    if (!t.roof) q.tree(t.x, t.z, t.r, 0, t.r < 2 ? DARK_LEAF : LEAF)
    else q.block(t.x - t.w, t.x + t.w, t.z - t.d, t.z + t.d, t.y, t.y + t.h, WALL, t.roof === 'flat' ? STONE : null), t.roof !== 'flat' && q.roof(t.x - t.w, t.x + t.w, t.z - t.d, t.z + t.d, t.y + t.h, 3, t.w > t.d ? 'u' : 'v')
  }
}
const KIND = { colosseum: 'arena', castrense: 'arena', ludus: SEATED ? 'school' : 'arena', circus: 'circus', smallcircus: 'circus', stadium: 'circus', theatre: 'theatre', diocletian: 'baths', caracalla: 'baths', constantine: 'baths', trajan: 'baths', titus: 'baths', bath: 'baths', pantheon: 'pantheon', hadrian: 'tomb', mausoleum: 'tomb', fortress: 'camp', palace: 'palace', aurea: 'palace', warehouses: 'stores', horti: 'garden', naumachia: 'basin', temple: 'temple', hearth: 'round' }
export function pictureOf(o) {
  const id = o.kind, name = o.job || ''
  if (o.style === 'column') return 'pillar'
  if (o.style === 'arch') return 'arch'
  if (id === 'ulpia') return 'ulpia'
  if (o.style === 'precinct') return /basilica/.test(id) ? 'basilica' : 'forum'
  if (o.landmark?.laid) return 'garden'
  if (KIND[o.style]) return KIND[o.style]
  if (o.landmark?.id === 'records' || id === 'records') return 'arcade'
  if (id === 'hercules') return 'round'
  if (id === 'portunus' || id === 'southceres' || id === 'northquirinal' || id === 'eastminerva' || id === 'southdiana') return 'temple'
  if (/^(works|aemilia|basilicaconstantine)$/.test(id)) return 'basilica'
  if (id === 'theatre') return 'theatre'
  if (id === 'baths') return 'baths'
  if (id === 'island') return 'shore'
  if (/^(rostra|maxima|consentes)$/.test(id)) return 'platform'
  if (/^(juturna|mundus|eastlions)$/.test(id)) return 'pool'
  if (/tumulus|portraits/.test(id)) return 'cypresses'
  if (/farms|orchards|olives|gardens|plain|villa/.test(id)) return 'farm'
  if (/warehouses|porticus|granary|grain/.test(id)) return 'stores'
  return o.style ? 'court' : 'hall'
}
const TALL = new Map((PLAN?.landmarks || []).map((q) => [q.id, q.h]))
// (What does not stand yet is plain ground.)
// (The small gardens have no names, only their pictures.)
const greens = plots.map((o) => ({ kind: o.id, x: o.x, z: o.z, yaw: o.yaw, width: o.w, depth: o.d, landmark: o, small: true }))
const sorted = [...built.filter(standing), ...greens].map((o) => ({ ...o, south: o.z + reachOf(o)[1], side: Math.hypot(o.width, o.depth) / 2, tall: o.tall || Math.max(5, TALL.get(o.kind) || 9), picture: pictureOf(o) })).sort((a, b) => a.south - b.south)
export function drawPlace(c, m, o, { grow = 1, pale = false } = {}) {
  PICTURES[o.picture](pencil(c, m, o, grow, pale), o.width, o.depth, o)
}

// ---- Houses ----
const homes = objects.filter((o) => o.kind === 'house').sort((a, b) => a.z - b.z)
const TILES = ['#cf8a60', '#c67d55', '#d6976b', '#c98563'], floors = (o) => 0.65 * height(o), height = (o) => { const k = o.plot?.model || ''; return /tower/.test(k) ? 15 : /insula\/(row|balcony|leaning|modest)/.test(k) ? 11 : /insula/.test(k) ? 8 : 5.5 }
const quad = (o, X, Y, grow = 0) => {
  const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = o.width / 2 + grow, b = o.depth / 2 + grow
  return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [X(o.x + u * c + v * s), Y(o.z - u * s + v * c)])
}
function plainHouses(c, list, X, Y, color) {
  c.beginPath()
  for (const o of list) {
    const q = quad(o, X, Y)
    c.moveTo(q[0][0], q[0][1])
    for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1])
    c.closePath()
  }
  c.fillStyle = color
  c.fill()
}
function house(c, o, X, Y, s, dpr) {
  const q = quad(o, X, Y), up = floors(o) * s * K, sn = Math.sin(o.yaw), cs = Math.cos(o.yaw), tile = TILES[(o.plot?.n ?? 0) % 4]
  const lift = (p, h = up) => [p[0], p[1] - h], normal = [-cs, -sn, cs, sn], east = [-sn, cs, sn, -cs]
  const face = (pts, fill) => {
    c.beginPath()
    for (const p of pts) c.lineTo(p[0], p[1])
    c.closePath()
    c.fillStyle = fill
    c.fill()
    c.stroke()
  }
  c.strokeStyle = '#6b452fcc'
  c.lineWidth = 0.75 * dpr
  for (let i = 0; i < 4; i++) {
    if (normal[i] < 0.02) continue
    const a = q[i], b = q[(i + 1) % 4]
    face([a, b, lift(b), lift(a)], east[i] > 0.25 ? '#d3b48a' : '#ecd8b0')
    if (s > 3.2 * dpr && normal[i] > 0.4) {
      // Windows, a floor at a time, and a door.
      c.fillStyle = '#7c5238'
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.floor(l / (3.4 * s))), rows = Math.round(floors(o) / 4)
      for (let r = 0; r < rows; r++) for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - ((r + 0.42) * up) / rows; r || j !== n >> 1 ? c.fillRect(x - 0.45 * s, y - 0.7 * s * K, 0.9 * s, 1.5 * s * K) : c.fillRect(x - 0.7 * s, y - 0.4 * s, 1.4 * s, 1.9 * s) }
    }
  }
  const t = q.map((p) => lift(p)), mid = (a, b, h = 0) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h]
  if (/domus/.test(o.plot?.model || '') && Math.min(o.width, o.depth) > 8) {
    // A house round its own court, with the pool that catches the rain.
    face(t, tile)
    const m = mid(t[0], t[2]), into = (p, k) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]
    for (const p of t) (c.beginPath(), c.moveTo(p[0], p[1]), c.lineTo(...into(p, 0.42)), c.stroke())
    face(t.map((p) => into(p, 0.42)), '#f1e2bd')
    face(t.map((p) => into(p, 0.2)), /garden/.test(o.plot.model) ? GREEN : WATER)
    return
  }
  const rise = Math.min(o.width, o.depth) * 0.24 * s * K, wide = o.width >= o.depth, i = wide ? 0 : 1
  const [a, b, d, e] = [t[i], t[i + 1], t[(i + 2) % 4], t[(i + 3) % 4]], r1 = mid(b, d, rise), r0 = mid(e, a, rise)
  const one = [[a, b, r1, r0], normal[i]], two = [[d, e, r0, r1], normal[(i + 2) % 4]]
  const [far, near] = one[1] < two[1] ? [one, two] : [two, one]
  face(far[0], mix(tile, '#ffffff', 0.12))
  for (const [p, r, w, n] of [[b, d, r1, normal[i + 1]], [e, a, r0, normal[(i + 3) % 4]]]) if (n > 0.02) face([p, r, w], '#e2c799')
  face(near[0], mix(tile, DARK, 0.16))
}
// ---- What stands in front of a spot ----
// Buildings are drawn standing up, so a roof can cover the street behind it. The inked route asks here, and goes dotted
// where it passes behind one: 1 a house, 2 a great building.
const OPENWORK = new Set(['forum', 'court', 'baths', 'garden', 'basin', 'stores', 'pool', 'platform', 'arch', 'pillar', 'camp', 'farm', 'cypresses', 'arena', 'school', 'circus', 'ulpia', 'arcade', 'shore'])
const fronts = new Map()
if (PLAN) for (const [list, sort] of [[homes, 1], [sorted.filter((o) => !OPENWORK.has(o.picture)), 2]]) for (const o of list) {
  const c = Math.cos(o.yaw || 0), n = Math.sin(o.yaw || 0), r = Math.hypot(o.width, o.depth) / 2, up = (sort === 1 ? floors(o) + 1.5 : o.tall * 1.2) * K, f = { o, c, n, up, sort }
  for (let i = Math.floor((o.x - r) / 16); i <= Math.floor((o.x + r) / 16); i++) for (let j = Math.floor((o.z - r - up) / 16); j <= Math.floor((o.z + r) / 16); j++) { const key = i * 4096 + j; (fronts.get(key) || fronts.set(key, []).get(key)).push(f) }
}
export function behind(x, z) {
  let most = 0
  for (const { o, c, n, up, sort } of fronts.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)) || []) if (sort > most) for (let t = 0; t <= up; t += 1) {
    const dx = x - o.x, dz = z + t - o.z
    if (Math.abs(dx * c - dz * n) < o.width / 2 && Math.abs(dx * n + dz * c) < o.depth / 2) { most = sort; break }
  }
  return most
}

// ---- Open country ----
// Where nothing stands, a few field strips and tufts of grass: plain ground, and no promise of anything to find there.
const fields = new Map(), F = 27
const inPoly = (x, z, poly) => { let on = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) on = !on } return on }
function field(i, j) {
  const key = i * 4096 + j
  if (fields.has(key)) return fields.get(key)
  const seed = noise(i * 57.3 + j * 113.7), x = (i + 0.5) * F + (seed - 0.5) * 8, z = (j + 0.5) * F + (noise(seed * 91) - 0.5) * 8, yaw = noise(Math.floor(i / 3) * 7.1 + Math.floor(j / 3) * 3.3) * 2.2 - 1.1, a = 9 + seed * 3, b = 8
  let free = true
  for (let u = -a - 1; free && u <= a + 1; u += 5) for (let v = -b - 1; free && v <= b + 1; v += 5) {
    const px = x + u * Math.cos(yaw) - v * Math.sin(yaw), pz = z + u * Math.sin(yaw) + v * Math.cos(yaw)
    free = walkable(Math.round(px), Math.round(pz)) && !(fronts.get(Math.floor(px / 16) * 4096 + Math.floor(pz / 16)) || []).some(({ o }) => Math.hypot(o.x - px, o.z - pz) < Math.hypot(o.width, o.depth) / 2 + 3)
  }
  if (free) free = !inSmall(x, z, 16) && !built.some((o) => Math.hypot(o.x - x, o.z - z) < Math.hypot(o.width, o.depth) / 2 + 16) && !(PLAN.paved || []).some((q) => inPoly(x, z, q.poly)) && !(PLAN.planting || []).some((q) => inPoly(x, z, q.poly))
  if (free) free = !roads.some((v) => { const e = boxes.get(v); if (x < e[0] - 22 || x > e[1] + 22 || z < e[2] - 22 || z > e[3] + 22) return false; for (let n = 1; n < v.pts.length; n++) { const [p, q] = v.pts[n - 1], [r, t] = v.pts[n], l = (r - p) ** 2 + (t - q) ** 2 || 1, w = Math.max(0, Math.min(1, ((x - p) * (r - p) + (z - q) * (t - q)) / l)); if (Math.hypot(x - p - w * (r - p), z - q - w * (t - q)) < 10 + v.half) return true } return false })
  const f = free ? { x, z, yaw, a, b, seed } : null
  fields.set(key, f)
  return f
}
function drawField(c, f, X, Y, s, dpr) {
  const cs = Math.cos(f.yaw), sn = Math.sin(f.yaw), at = (u, v) => [X(f.x + u * cs - v * sn), Y(f.z + u * sn + v * cs)]
  if (f.seed < 0.45) {
    c.strokeStyle = '#8d8a4a99'
    c.lineWidth = 0.9 * dpr
    c.beginPath()
    for (let n = 0; n < 7; n++) { const [x, y] = at((noise(f.seed * 31 + n) - 0.5) * 24, (noise(f.seed * 77 + n) - 0.5) * 20), r = Math.max(2.4 * dpr, 0.9 * s); for (const e of [-0.6, 0, 0.6]) (c.moveTo(x, y), c.lineTo(x + e * r, y - r)) }
    c.stroke()
    return
  }
  const strips = 4
  for (let n = 0; n < strips; n++) {
    const v0 = -f.b + (n * 2 * f.b) / strips, v1 = v0 + (2 * f.b) / strips
    c.beginPath()
    for (const [u, v] of [[-f.a, v0], [f.a, v0], [f.a, v1], [-f.a, v1]]) c.lineTo(...at(u, v))
    c.closePath()
    c.fillStyle = (n + Math.floor(f.seed * 9)) % 2 ? '#c9b86a66' : '#a9ad6455'
    c.fill()
  }
  c.strokeStyle = '#8d7a4270'
  c.lineWidth = 0.7 * dpr
  c.beginPath()
  for (let v = -f.b; v <= f.b + 0.1; v += f.b / 4) (c.moveTo(...at(-f.a, v)), c.lineTo(...at(f.a, v)))
  c.stroke()
}

// ---- Trees of the gardens, groves and vineyards ----
const woods = (PLAN?.planting || []).filter((q) => /grove|pine|oaks|willow|vines|kitchen|shrubs/.test(q.kind)).map((q) => {
  const xs = q.poly.map((p) => p[0]), zs = q.poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs)
  return { ...q, x0, x1, z0, z1, x: (x0 + x1) / 2, z: (z0 + z1) / 2 }
})
const roads = viae.filter((v) => !v.stairs), big = roads.filter((v) => v.cls !== 'lane'), lanes = roads.filter((v) => v.cls === 'lane')
const boxes = new Map(roads.map((v) => [v, [Math.min(...v.pts.map((p) => p[0])), Math.max(...v.pts.map((p) => p[0])), Math.min(...v.pts.map((p) => p[1])), Math.max(...v.pts.map((p) => p[1]))]]))

// Shop signs: a round board with what is sold there.
export function shopSign(c, x, y, r, trade) {
  c.save()
  c.translate(x, y)
  c.scale(r / 10, r / 10)
  c.beginPath()
  c.arc(0, 0, 9.4, 0, 7)
  c.fillStyle = '#fdf6e3'
  c.fill()
  c.lineWidth = 1.5
  c.strokeStyle = INK
  c.stroke()
  c.lineWidth = 1.2
  c.lineCap = c.lineJoin = 'round'
  const shape = (fill, draw) => (c.beginPath(), draw(), (c.fillStyle = fill), c.fill(), c.stroke())
  if (trade === 'PANIS') {
    shape('#d8963e', () => c.arc(0, 0, 5.8, 0, 7))
    c.beginPath()
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; c.moveTo(-5 * Math.cos(a), -5 * Math.sin(a)), c.lineTo(5 * Math.cos(a), 5 * Math.sin(a)) }
    c.stroke()
  } else if (trade === 'PISCES') {
    shape(WATER, () => (c.ellipse(-1, 0, 5, 2.9, 0, 0, 7), c.moveTo(3, 0), c.lineTo(6.6, -3), c.lineTo(6.6, 3), c.closePath()))
    c.fillStyle = INK
    c.fillRect(-4, -1, 1.2, 1.2)
  } else if (trade === 'CAUPONA') {
    shape('#a13a3a', () => (c.moveTo(-3, -5.6), c.lineTo(2, -5.6), c.lineTo(1.6, -3), c.quadraticCurveTo(4.6, 0, 3.4, 5.6), c.lineTo(-4.4, 5.6), c.quadraticCurveTo(-5.6, 0, -2.6, -3), c.closePath()))
    c.beginPath(), c.arc(4, -1, 2.6, -1.6, 1.7), c.stroke()
  } else if (trade === 'OLEVM') {
    shape(OCHRE, () => (c.moveTo(-1.6, -6), c.lineTo(1.6, -6), c.lineTo(1.4, -3.6), c.quadraticCurveTo(4.6, -1.6, 0, 6.6), c.quadraticCurveTo(-4.6, -1.6, -1.4, -3.6), c.closePath()))
  } else {
    c.beginPath(), c.moveTo(0, 6), c.lineTo(0, -2), c.stroke()
    for (const [u, v] of [[-2.6, 1.6], [2.6, 0], [-2.4, -2.4], [2.2, -3.6], [0, -5]]) shape(GREEN, () => c.ellipse(u, v, 2.5, 1.5, u < 0 ? 0.5 : -0.5, 0, 7))
  }
  c.restore()
}
const traders = objects.filter((o) => o.kind === 'house' && o.shop?.item !== undefined && /PANIS|PISCES|CAUPONA|OLEVM|HERBAE/.test(o.shop.sign || ''))

// ---- Four small jokes, for whoever looks right in. They have no name, no ring and no sign: nothing to tap. ----
// Each finds its own place in the city's data: a house in the Subura, the river by the warehouses, a temple's steps.
const steps = (PLAN?.roads || []).filter((q) => q.stairs)
const JOKES = []
function jokes() {
  if (JOKES.length) return JOKES
  const place = (id) => built.find((o) => o.kind === id), sub = viae.find((v) => v.key === 'subura') || viae.find((v) => v.name === 'Subura')
  const by = place('castor') || place('saturn'), quay = place('emporium'), circus = place('circus'), senate = place('curia')
  if (by) JOKES.push({ x: by.x + reachOf(by)[0] + 4, z: by.z + reachOf(by)[1] + 1, draw: otto })
  if (sub) { const [x, z] = sub.pts[sub.pts.length >> 1]; JOKES.push({ x, z, draw: pickpocket }) }
  if (quay) { const [x, z] = river.reduce((a, b) => (Math.hypot(b[0] - quay.x, b[1] - quay.z) < Math.hypot(a[0] - quay.x, a[1] - quay.z) ? b : a)); JOKES.push({ x, z, draw: overladen }) }
  if (circus) JOKES.push({ x: circus.x - circus.width * 0.2, z: circus.z + circus.depth * 0.24, draw: runaway })
  if (senate) JOKES.push({ x: senate.x - reachOf(senate)[0] - 5, z: senate.z + reachOf(senate)[1] + 1, draw: sleeper })
  return JOKES
}
const stick = (c, pts, w, color) => { c.beginPath(); for (const p of pts) c.lineTo(...p); c.strokeStyle = color; c.lineWidth = w; c.stroke() }
const spot = (c, x, y, a, b, fill, w = 0.12, t = 0) => { c.beginPath(); c.ellipse(x, y, a, b, t, 0, 7); c.fillStyle = fill; c.fill(); if (w) (c.strokeStyle = INK), (c.lineWidth = w), c.stroke() }
function otto(c) {
  // Asleep on his side: black, white and rust, like the one who walks about the city.
  spot(c, 0, 0, 1.9, 0.95, '#2b2422')
  spot(c, 0.5, 0.45, 1, 0.4, '#f6efe2', 0)
  stick(c, [[-1.7, -0.2], [-2.6, -0.6]], 0.42, '#2b2422')
  stick(c, [[0.9, 0.7], [1.9, 1]], 0.38, '#a85a2c')
  stick(c, [[-0.8, 0.8], [0.1, 1.15]], 0.38, '#a85a2c')
  spot(c, 1.95, -0.1, 0.8, 0.62, '#2b2422')
  spot(c, 2.35, 0.1, 0.45, 0.24, '#f6efe2', 0)
  spot(c, 1.55, -0.45, 0.28, 0.5, '#2b2422', 0.1, 0.5)
  c.fillStyle = INK
  c.font = '600 1.5px Cinzel, serif'
  c.fillText('z', 2.9, -1.1), c.fillText('z', 3.7, -2)
}
const person = (c, x, y, cloth, lean = 0) => {
  stick(c, [[x - 0.25, y], [x - 0.15, y - 0.8]], 0.26, INK), stick(c, [[x + 0.3, y], [x + 0.15, y - 0.8]], 0.26, INK)
  c.beginPath(), c.moveTo(x - 0.6, y - 0.6), c.lineTo(x + 0.6, y - 0.6), c.lineTo(x + 0.35 + lean, y - 2), c.lineTo(x - 0.35 + lean, y - 2), c.closePath()
  c.fillStyle = cloth, c.fill(), (c.strokeStyle = INK), (c.lineWidth = 0.12), c.stroke()
  spot(c, x + lean * 1.2, y - 2.35, 0.42, 0.45, '#c98f63')
}
function pickpocket(c) {
  person(c, 1, 0, '#f4ead2')
  person(c, -1, 0.1, '#5b5044', 0.25)
  stick(c, [[-0.6, -1.4], [0.45, -1.05]], 0.2, '#c98f63')
  spot(c, 0.6, -0.95, 0.24, 0.28, OCHRE)
}
function overladen(c) {
  c.beginPath(), c.moveTo(-5, -0.6), c.quadraticCurveTo(-4, 1.5, -2, 1.5), c.lineTo(2.6, 1.5), c.quadraticCurveTo(4.4, 1.3, 5, -0.9), c.closePath()
  c.fillStyle = '#8a4b2a', c.fill(), (c.strokeStyle = INK), (c.lineWidth = 0.16), c.stroke()
  for (let r = 0; r < 5; r++) for (let i = 0; i < 7 - r; i++) spot(c, -3.2 + r * 0.52 + i * 1.05 + (r === 4 ? 0.35 : 0), -0.3 - r * 0.95, 0.42, 0.62, i % 2 ? '#c8744a' : '#b9603a')
  person(c, 4.2, -0.3, '#7d9a94')
  stick(c, [[-5.6, 1.7], [-3.6, 1.9]], 0.16, '#f4ead2'), stick(c, [[1, 1.9], [4.6, 1.8]], 0.16, '#f4ead2')
}
function runaway(c) {
  // A chariot that has lost its driver, and the driver.
  spot(c, 0, -0.9, 1.5, 0.6, '#7a4a2c'), spot(c, 1.6, -1.6, 0.6, 0.35, '#7a4a2c', 0.12, -0.6)
  for (const x of [-0.9, -0.4, 0.7, 1.2]) stick(c, [[x, -0.6], [x + 0.35, 0.3]], 0.2, '#7a4a2c')
  stick(c, [[-1.4, -0.9], [-2.8, -0.6]], 0.14, INK), spot(c, -3.3, -0.3, 0.6, 0.6, OCHRE), spot(c, -3.4, -1.1, 0.8, 0.5, '#4a7a4a')
  person(c, -8, 0.4, '#4a7a4a', 0.4), stick(c, [[-7.4, -1.4], [-6.5, -2]], 0.2, '#c98f63')
}
function sleeper(c) {
  // A senator on a bench, resting his eyes during somebody's speech.
  stick(c, [[-1.8, 0], [1.8, 0]], 0.5, STONE), stick(c, [[-1.5, 0], [-1.5, 0.7]], 0.3, INK), stick(c, [[1.5, 0], [1.5, 0.7]], 0.3, INK)
  spot(c, -0.1, -0.55, 1.5, 0.45, '#f7f0df'), stick(c, [[-1.4, -0.5], [1.1, -0.6]], 0.16, '#8e2b4a'), spot(c, 1.7, -0.7, 0.42, 0.4, '#c98f63')
}

// ---- The whole sheet ----
// m: { x, z, scale, hw, hh, dpr } in canvas pixels. seen: a test of a building's id (has he been there?). A generator:
// each step is a few milliseconds' work, so the caller can stop between them and go on in the next frame.
export function* paint(c, m, { seen = () => true, corner = false } = {}) {
  const { x, z, scale: s, hw, hh, dpr } = m, k = s / dpr, X = (a) => hw + (a - x) * s, Y = (b) => hh + (b - z) * s
  const x0 = x - hw / s, x1 = x + hw / s, z0 = z - hh / s, z1 = z + hh / s, inside = (a, b, r) => a > x0 - r && a < x1 + r && b > z0 - r && b < z1 + r
  const px = (n) => n * dpr
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.globalAlpha = 1
  c.lineCap = c.lineJoin = 'round'
  c.fillStyle = '#dccf9a'
  c.fillRect(0, 0, hw * 2, hh * 2)
  // Inside the walls the ground is pale plaster; outside, fields.
  path(c, walls[0], X, Y)
  c.closePath()
  c.fillStyle = '#f0e2bd'
  c.fill()
  const r = relief()
  c.imageSmoothingEnabled = true
  c.globalAlpha = k > 1.2 ? 0.7 : 1
  c.drawImage(r.cv, X(r.x), Y(r.z), r.w * s, r.h * s)
  c.globalAlpha = 1
  for (const [a, b, q] of parks) if (inside(a, b, q + 10)) (c.beginPath(), c.ellipse(X(a), Y(b), (q + 8) * s, (q + 8) * s, 0, 0, 7), (c.fillStyle = '#9fae6c99'), c.fill())
  if (k > 0.3) {
    c.fillStyle = '#93a56399'
    c.beginPath()
    for (const q of woods) if (q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1) { q.poly.forEach(([a, b], i) => (i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b)))); c.closePath() }
    c.fill()
  }
  // The hills' slopes in short pen strokes, downhill.
  c.beginPath()
  const l = Math.max(px(3), Math.min(px(9), 9 * s)), thin = k < 0.25 ? 3 : 1
  for (let i = 0; i < r.strokes.length; i += thin) { const [a, b, u, v, n] = r.strokes[i]; if (inside(a, b, 10)) (c.moveTo(X(a), Y(b)), c.lineTo(X(a) + u * l * (0.5 + n / 2), Y(b) + v * l * (0.5 + n / 2))) }
  c.strokeStyle = '#7a4a2470'
  c.lineWidth = px(k < 0.25 ? 0.7 : 1)
  c.stroke()
  if (k < 0.3) title(c, X, Y, s, dpr)
  yield
  // The river and its island.
  for (const [w, color] of [[Math.max(43 * s, px(8)), INK], [Math.max(43 * s, px(8)) - px(2.4), '#e8d7a4'], [Math.max(36 * s, px(5)), WATER]]) (path(c, river, X, Y), (c.lineWidth = w), (c.strokeStyle = color), c.stroke())
  if (k > 0.3) {
    c.strokeStyle = '#eef6ee99'
    c.lineWidth = px(1)
    c.beginPath()
    for (let i = 1; i < river.length; i++) {
      const [a, b] = river[i - 1], [d, e] = river[i], len = Math.hypot(d - a, e - b), gap = Math.max(9, 24 / k)
      for (let t = gap / 2; t < len; t += gap) for (const side of [-1, 1]) { const u = a + ((d - a) * t) / len + side * 8 * noise(t + i), v = b + ((e - b) * t) / len + side * 9; if (inside(u, v, 8)) (c.moveTo(X(u) - px(4), Y(v)), c.quadraticCurveTo(X(u) - px(2), Y(v) - px(2.4), X(u), Y(v)), c.quadraticCurveTo(X(u) + px(2), Y(v) + px(2.4), X(u) + px(4), Y(v))) }
    }
    c.stroke()
  }
  c.save()
  c.translate(X(island[0]), Y(island[1]))
  c.rotate(0.45)
  c.beginPath()
  c.ellipse(0, 0, 35 * s, 13 * s, 0, 0, 7)
  c.fillStyle = '#efe0b4'
  c.fill()
  c.strokeStyle = INK
  c.lineWidth = px(1)
  c.stroke()
  c.restore()
  // Streets. Lanes only when there is room; the main streets always, with an inked edge.
  const seenRoad = (v) => { const [a, b, d, e] = boxes.get(v); return b > x0 - 20 && a < x1 + 20 && e > z0 - 20 && d < z1 + 20 }
  const wide = (v) => Math.max(v.half * 2 * s, px(k < 0.3 ? (v.cls === 'street' ? 1.6 : 2.2) : v.cls === 'street' ? 4 : 5))
  const show = big.filter(seenRoad), little = k > 0.45 ? lanes.filter(seenRoad) : [], flights = k > 0.3 ? steps.filter((q) => q.pts.some(([a, b]) => inside(a, b, 40))) : []
  const narrow = (v) => Math.max(px(1), v.half * 2 * s), flight = (v) => Math.max(px(3.4), v.half * 2 * s)
  const stroke = (v, w, color) => (path(c, v.pts, X, Y), (c.lineWidth = w), (c.strokeStyle = color), c.stroke())
  // Every edge first and every surface after, so that a street, a lane and a stair that meet are drawn as one way.
  if (k > 0.8) for (const v of little) stroke(v, narrow(v) + px(1), '#a5794a66')
  for (const v of flights) stroke(v, flight(v) + px(1.8), '#7a4c2b')
  for (const v of show) stroke(v, wide(v) + px(k < 0.3 ? 1 : 1.8), k < 0.3 ? '#8a5a34' : '#7a4c2b')
  for (const v of little) stroke(v, narrow(v), k > 1 ? '#f8edcf' : '#f8edcfcc')
  for (const v of flights) stroke(v, flight(v), '#f3e2b8')
  for (const v of show) stroke(v, wide(v), '#fff6dc')
  // The stairs' steps.
  c.strokeStyle = '#8f6238'
  c.lineWidth = px(0.9)
  c.lineCap = 'butt'
  c.beginPath()
  for (const q of flights) {
    const h = flight(q) / 2 / s
    for (let i = 1; i < q.pts.length; i++) { const [a, b] = q.pts[i - 1], [d, e] = q.pts[i], len = Math.hypot(d - a, e - b) || 1, u = (d - a) / len, v = (e - b) / len; for (let t = 0; t < len; t += Math.max(1.2, 3 / k)) (c.moveTo(X(a + u * t - v * h), Y(b + v * t + u * h)), c.lineTo(X(a + u * t + v * h), Y(b + v * t - u * h))) }
  }
  c.stroke()
  c.lineCap = 'round'
  yield
  // Aqueducts: a row of arches.
  if (k > 0.3) for (const line of aqueducts) { path(c, line, X, Y); c.strokeStyle = '#8c6a4c'; c.lineWidth = Math.max(px(2.6), 3 * s); c.stroke(); path(c, line, X, Y); c.setLineDash([px(2), px(4)]); c.lineCap = 'butt'; c.strokeStyle = '#efe0bb'; c.lineWidth = Math.max(px(1.2), 1.4 * s); c.stroke(); c.setLineDash([]); c.lineCap = 'round' }
  // The walls: the old one in tufa, the great one in brick, with towers.
  const thick = Math.max(px(k < 0.3 ? 2.2 : 3.4), Math.min(px(9), 4 * s))
  for (const [line, color, t] of [[servian, '#b9a273', 0.75], ...walls.map((w) => [w, '#b4583a', 1])]) {
    for (const [w, col] of [[thick * t + px(1.8), INK], [thick * t, color]]) (path(c, line, X, Y), (c.lineWidth = w), (c.strokeStyle = col), c.stroke())
    if (t === 1 && k > 0.12) {
      const gap = Math.max(46, 13 / k), h = thick * 0.95
      let left = 0
      for (let i = 1; i < line.length; i++) {
        const [a, b] = line[i - 1], [d, e] = line[i], len = Math.hypot(d - a, e - b)
        for (let q = left; q < len; q += gap) { const u = a + ((d - a) * q) / len, v = b + ((e - b) * q) / len; if (!inside(u, v, 10)) continue; c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = px(0.9); c.beginPath(); c.rect(X(u) - h / 1.5, Y(v) - h * 1.5, h * 1.33, h * 1.9); c.fill(); c.stroke() }
        left = (left - len) % gap
        if (left < 0) left += gap
      }
    }
  }
  for (const q of decks) {
    c.save()
    c.translate(X(q.x), Y(q.z))
    c.rotate(q.angle)
    const w = Math.max(q.length * s, px(9)), h = Math.max(10 * s, px(3))
    c.fillStyle = STONE
    c.strokeStyle = INK
    c.lineWidth = px(1)
    c.beginPath(), c.rect(-w / 2, -h / 2, w, h), c.fill(), c.stroke()
    c.restore()
  }
  if (k > 0.5 && !corner) {
    let done = 0
    for (let i = Math.floor(x0 / F); i <= Math.floor(x1 / F); i++) for (let j = Math.floor(z0 / F); j <= Math.floor(z1 / F); j++) {
      const f = field(i, j)
      if (f) drawField(c, f, X, Y, s, dpr)
      if (++done % 12 === 0) yield
    }
  }
  // Houses: a quiet wash from far off, plain blocks, then roofs.
  const near = homes.filter((o) => inside(o.x, o.z, 24))
  if (k < NEAR) {
    plainHouses(c, near, X, Y, k < FAR ? '#d9b78a88' : '#ddb98e')
    if (k > 0.7) {
      const dim = near.map((o) => o)
      c.beginPath()
      for (const o of dim) { const q = quad(o, X, Y); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; if (b[0] < a[0] - 0.5) (c.moveTo(a[0], a[1]), c.lineTo(b[0], b[1])) } }
      c.strokeStyle = '#a9794f99'
      c.lineWidth = px(1)
      c.stroke()
    }
    yield
  }
  // Buildings and roofs together, from north to south, so that what is nearer covers what is behind.
  const grow = (o) => (GREATEST.includes(o.kind) && !corner ? growth(o, k) : 1)
  const places = sorted.filter((o) => inside(o.x, o.z, o.side * grow(o) + 45)).map((o) => ({ o, at: o.south }))
  const trees = []
  if (k >= 0.8) for (const q of woods) {
    if (!(q.x1 > x0 - 5 && q.x0 < x1 + 5 && q.z1 > z0 - 5 && q.z0 < z1 + 5)) continue
    const vines = /vines|kitchen|shrubs/.test(q.kind), gap = vines ? 4.5 : 9
    for (let a = q.x0 + gap / 2, i = 0; a < q.x1; a += gap) for (let b = q.z0 + gap / 2; b < q.z1; b += gap, i++) { const u = a + (vines ? 0 : (noise(a * 3 + b) - 0.5) * 5), v = b + (vines ? 0 : (noise(b * 5 + a) - 0.5) * 5); if (inside(u, v, 5) && within(q.poly, u, v)) trees.push({ tree: vines ? 1.3 : 2.6 + noise(i) * 1.2, x: u, z: v, at: v, dark: !vines && i % 3 === 0 }) }
  }
  const all = [...places, ...(k >= NEAR ? near.map((o) => ({ home: o, at: o.z + Math.abs((o.width / 2) * Math.sin(o.yaw)) + Math.abs((o.depth / 2) * Math.cos(o.yaw)) })) : []), ...trees].sort((a, b) => a.at - b.at)
  let n = 0
  for (const q of all) {
    if (q.o) {
      const g = grow(q.o)
      if (g > 1.02 || q.o.style === 'column') continue // (bigger than life: on top of everything, below)
      drawPlace(c, m, q.o, { pale: !q.o.small && !seen(q.o.kind) })
      n += 14
    } else if (q.home) (house(c, q.home, X, Y, s, dpr), (n += 1))
    else (blob(c, X(q.x), Y(q.z) - q.tree * s, q.tree * s, q.dark ? LEAF : GREEN, '#3a2215aa', px(0.8)), (n += 0.3))
    if (n > 60) (yield, (n = 0))
  }
  for (const { o } of places) if (grow(o) > 1.02 || o.style === 'column') drawPlace(c, m, o, { grow: grow(o), pale: !seen(o.kind) })
  yield
  // The gates, the small shrines, the shops' boards.
  if (k > 0.3) for (const q of shrines) if (/^Porta /.test(q.name) && !q.landmark && inside(q.x, q.z, 10)) arch(c, X(q.x), Y(q.z), Math.max(px(7), Math.min(px(20), 9 * s)), dpr)
  if (k >= NEAR) for (const q of small) {
    if (!inside(q.x, q.z, 10)) continue
    const x = X(q.x), y = Y(q.z), r = Math.max(px(4), Math.min(px(9), 2.4 * s))
    if (q.kind === 'arch') arch(c, x, y, Math.max(px(8), Math.min(px(20), 9 * s)), dpr)
    else if (q.kind === 'fountain') (blob(c, x, y, r * 0.8, STONE, INK, px(0.9)), blob(c, x, y, r * 0.5, WATER, INK, px(0.6)))
    else if (q.kind === 'stone') (c.beginPath(), c.roundRect(x - r * 0.35, y - r, r * 0.7, r, [r * 0.35, r * 0.35, 0, 0]), (c.fillStyle = STONE), c.fill(), (c.strokeStyle = INK), (c.lineWidth = px(0.9)), c.stroke())
    else altar(c, x, y, r, dpr)
  }
  for (const [a, b] of gates) if (inside(a, b, 20)) arch(c, X(a), Y(b), Math.max(px(k < 0.3 ? 4.5 : 8), Math.min(px(24), 11 * s)), dpr)
  if (k >= 1.9) for (const o of traders) if (inside(o.x, o.z, 10)) shopSign(c, X(o.x), Y(o.z) - (floors(o) * 0.5) * s * K, px(k > 3 ? 11 : 9), o.shop.sign)
  if (k >= 2.6) for (const j of jokes()) if (inside(j.x, j.z, 14)) { c.save(); c.translate(X(j.x), Y(j.z)); c.scale(s * 1.15, s * 1.15); j.draw(c); c.restore() }
  c.fillStyle = c.createPattern(flecks(), 'repeat')
  c.fillRect(0, 0, hw * 2, hh * 2)
}
// Outside the walls, when the whole city is in view: its name in large letters, and the winds.
function title(c, X, Y, s, dpr) {
  const [x0, x1, z0, z1] = WHOLE, mid = X((x0 + x1) / 2), wide = (x1 - x0) * s
  c.save()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#8e2f1c'
  c.globalAlpha = 0.82
  c.font = '600 ' + wide * 0.115 + 'px Cinzel, Georgia, serif'
  const y = Y(z0) - wide * 0.13, letters = 'ROMA', gap = wide * 0.15
  for (const [i, ch] of [...letters].entries()) c.fillText(ch, mid + (i - 1.5) * gap, y)
  c.strokeStyle = '#8e2f1c'
  c.lineWidth = 1.4 * dpr
  for (const e of [-1, 1]) for (const h of [-0.012, 0.012]) (c.beginPath(), c.moveTo(mid + e * wide * 0.32, y + h * wide), c.lineTo(mid + e * wide * 0.47, y + h * wide), c.stroke())
  const [u, v, r] = [X(x1) - wide * 0.1, Y(z1) - wide * 0.115, wide * 0.066]
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2, q = i % 2 ? 0.6 : 1
    for (const e of [-1, 1]) (c.beginPath(), c.moveTo(u, v), c.lineTo(u + r * 0.24 * Math.cos(a + e * 0.6), v + r * 0.24 * Math.sin(a + e * 0.6)), c.lineTo(u + r * q * Math.cos(a), v + r * q * Math.sin(a)), c.closePath(), (c.fillStyle = e < 0 ? '#8e2f1c' : '#f6e8c4'), c.fill(), (c.lineWidth = 0.7 * dpr), (c.strokeStyle = INK), c.stroke())
  }
  c.fillStyle = INK
  c.font = '600 ' + r * 0.42 + 'px Cinzel, Georgia, serif'
  c.fillText('N', u, v - r * 1.3)
  c.restore()
}
const WHOLE = [Math.min(...walls.flat().map((p) => p[0])), Math.max(...walls.flat().map((p) => p[0])), Math.min(...walls.flat().map((p) => p[1])), Math.max(...walls.flat().map((p) => p[1]))]
function within(poly, x, z) {
  let on = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) on = !on }
  return on
}
function arch(c, x, y, r, dpr) {
  c.fillStyle = '#efdcae'
  c.strokeStyle = INK
  c.lineWidth = Math.max(0.9 * dpr, r * 0.08)
  c.beginPath(), c.rect(x - r / 2, y - r * 0.85, r, r), c.fill(), c.stroke()
  c.fillStyle = DARK
  c.beginPath(), c.arc(x, y - r * 0.22, r * 0.24, Math.PI, 0), c.lineTo(x + r * 0.24, y + r * 0.15), c.lineTo(x - r * 0.24, y + r * 0.15), c.closePath(), c.fill()
}
function altar(c, x, y, r, dpr) {
  c.fillStyle = STONE
  c.strokeStyle = INK
  c.lineWidth = 0.9 * dpr
  c.beginPath(), c.rect(x - r / 2, y - r, r, r), c.fill(), c.stroke()
  c.fillStyle = ROOF
  c.beginPath(), c.moveTo(x - r * 0.75, y - r), c.lineTo(x, y - r * 1.6), c.lineTo(x + r * 0.75, y - r), c.closePath(), c.fill(), c.stroke()
}
// All of it at once.
// The hills' shading is worked out once: while the game loads, not in the first frame that shows a map.
export const prepare = () => void relief()
export function paintNow(c, m, how) {
  for (const _ of paint(c, m, how));
}
export function forget() {
  grain = null
}

// ---- Himself: a gold boss with a point that turns the way he faces ----
// One drawing for both maps. r: half its width, more or less; turn: 0 is up the map.
export function medal(c, x, y, r, turn) {
  const u = r / 40, K = '#17130f', blend = (g, stops) => (stops.forEach(([t, color]) => g.addColorStop(t, color)), g)
  const rim = (a, b, d, e) => blend(c.createLinearGradient(a, b, d, e), [[0, '#fff3b8'], [0.3, '#d98f12'], [0.52, '#6b3703'], [0.72, '#f2bd3c'], [1, '#7a4306']])
  const disc = (q, fill) => (c.beginPath(), c.arc(0, 0, q, 0, 7), (c.fillStyle = fill), c.fill())
  const point = () => (c.beginPath(), c.moveTo(0, -64), c.lineTo(17, -34), c.lineTo(-17, -34), c.closePath())
  c.save()
  c.translate(x, y)
  c.scale(u, u)
  c.lineJoin = 'round'
  disc(47.5, '#fffaf0')
  c.save()
  c.rotate(turn)
  point(), (c.lineWidth = 13), (c.strokeStyle = '#fffaf0'), c.stroke()
  point(), (c.fillStyle = rim(-17, -64, 17, -34)), c.fill(), (c.lineWidth = 4), (c.strokeStyle = K), c.stroke()
  c.restore()
  disc(41, K), disc(37, rim(-37, -37, 37, 37)), disc(28, K)
  disc(25, blend(c.createRadialGradient(-7, -11, 0, -7, -11, 42.5), [[0, '#fffbe0'], [0.22, '#ffdf6b'], [0.55, '#e59a12'], [1, '#7a3f04']]))
  c.beginPath(), c.ellipse(-9, -11, 8, 4, (-38 * Math.PI) / 180, 0, 7), (c.fillStyle = '#ffffffd9'), c.fill()
  c.restore()
}
