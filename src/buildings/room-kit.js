// The insides of the shops (Rome's streets: houses-view.js): what is seen of a room while Lucius is in it.
// art.js still builds the old plain room, numbered and copied as ever: it stays as the room's hull, which the lens, the
// baked pieces' numbers and the fading go by (camera.js index). This file draws what is seen in its place: made when he
// steps in, for that one shop, and thrown away when he leaves, so the city holds one room at a time.
//   draw(shop) -> { front, rear }: { pos, col } each; front: the street wall, ceiling and lamps; rear: all the rest
//   furnish([front, rear] meshes, shop), strip([front, rear])
// Room metres: the shop's own frame, x across it, z towards the street, y up, the floor at 0.07.
// What blocks the way (world.js raise) and where the keeper and a guest stand (art.js taberna) is fixed: a counter for
// goods lies between z -3.6 and -2, two blocks at x 2.54 either side of a gap elsewhere, tables at x 3.4, z 0.5.
import * as T from 'three'
import { packGeometry } from '../streaming/pack.js'
import { DRAW, CHOICES, looks } from './room-goods.js'
import { shops, shopAt, walkable } from '../city/world.js'
import { toLocal } from '../city/streetplan.js'
const linear = new Map()
export const rgb = (c) => {
  if (Array.isArray(c)) return c
  if (!linear.has(c)) linear.set(c, new T.Color(c).toArray())
  return linear.get(c)
}
export const dim = (c, k) => { const q = rgb(c); return [q[0] * k, q[1] * k ** 1.08, q[2] * k ** 1.18] }
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return p.map((v, i) => v + (q[i] - v) * t) }
export const range = (n) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => i)
const tau = 2 * Math.PI
// A few drawing tools, as the baked models have them (tools/street/kit/kit.js), without what only a bake needs.
export function pen(seed) {
  let out = { pos: [], col: [] }, m = null, s = seed >>> 0
  const v = new T.Vector3()
  const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  const put = (p, c, k) => {
    v.set(p[0], p[1], p[2])
    if (m) v.applyMatrix4(m)
    out.pos.push(v.x, v.y, v.z)
    for (let i = 0; i < 3; i++) out.col.push(Math.max(0, Math.min(1, c[i] * k)))
  }
  const tri = (a, b, c, color, ka = 1, kb = ka, kc = ka) => { const q = rgb(color); put(a, q, ka); put(b, q, kb); put(c, q, kc) }
  const quad = (a, b, c, d, color, low = 1, high = low) => { tri(a, b, c, color, low, low, high); tri(a, c, d, color, low, high, high) }
  function at(x, y, z, fn, ry = 0, scale = 1, rx = 0, rz = 0) {
    const was = m, k = Array.isArray(scale) ? scale : [scale, scale, scale]
    m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(...k))
    if (was) m.premultiply(was)
    fn()
    m = was
  }
  // A box standing on y; faces: front, back, left, right, top, down. Its foot is a little darker.
  function box(x, y, z, w, h, d, c, faces = 'fblrt', low = 0.86) {
    const a = x - w / 2, b = x + w / 2, t = y + h, n = z - d / 2, f = z + d / 2
    if (faces.includes('f')) quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], c, low, 1)
    if (faces.includes('b')) quad([b, y, n], [a, y, n], [a, t, n], [b, t, n], c, low, 1)
    if (faces.includes('l')) quad([a, y, n], [a, y, f], [a, t, f], [a, t, n], c, low, 1)
    if (faces.includes('r')) quad([b, y, f], [b, y, n], [b, t, n], [b, t, f], c, low, 1)
    if (faces.includes('t')) quad([a, t, f], [b, t, f], [b, t, n], [a, t, n], c)
    if (faces.includes('d')) quad([a, y, n], [b, y, n], [b, y, f], [a, y, f], c, 0.8)
  }
  // Turned on a lathe: rings of [radius, height, shade] from the foot up. c: a colour, or (sector, ring) -> colour.
  function turned(x, y, z, rings, n, c, size = 1) {
    const P = ([r, h], i) => [x + Math.sin((i / n) * tau) * r * size, y + h * size, z + Math.cos((i / n) * tau) * r * size]
    for (let j = 0; j + 1 < rings.length; j++) {
      const p = rings[j], q = rings[j + 1], a = p[2] ?? 1, b = q[2] ?? 1
      for (let i = 0; i < n; i++) {
        const color = typeof c === 'function' ? c(i, j) : c
        if (p[0]) tri(P(p, i), P(p, i + 1), q[0] ? P(q, i + 1) : P(q, i), color, a, a, b)
        if (q[0]) tri(P(p, i), P(q, i + 1), P(q, i), color, a, b, b)
      }
    }
  }
  const ball = (x, y, z, rx, ry, rz, c, n = 6) => at(x, y, z, () => turned(0, 0, 0, n < 5 ? [[0, -1, 0.7], [1, 0], [0, 1]] : [[0, -1, 0.8], [0.9, -0.45, 0.85], [0.85, 0.5], [0, 1]], n, c), 0, [rx, ry, rz])
  // A flat thing in the plane it is drawn in, facing z: a painted field, an inlaid stone.
  const plate = (a, b, y0, y1, z, c, low = 1, high = low) => quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], c, low, high)
  const tile = (x, z, w, d, y, c, ry = 0) => { // ... and one lying on the floor
    const C = Math.cos(ry), S = Math.sin(ry), P = (u, v) => [x + u * C + v * S, y, z - u * S + v * C]
    // (In pieces: every corner is set on the ground below it, and between two far corners a bump would come through the floor.)
    const e = Math.max(1.6, Math.sqrt((w * d) / 110)), n = Math.ceil(w / e), m = Math.ceil(d / e), U = (i) => -w / 2 + (w * i) / n, V = (j) => -d / 2 + (d * j) / m
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) quad(P(U(i), V(j + 1)), P(U(i + 1), V(j + 1)), P(U(i + 1), V(j)), P(U(i), V(j)), c)
  }
  const two = (a, b, c, color) => { tri(a, b, c, color); tri(a, c, b, color, 0.9) } // (seen from both sides)
  const stick = (a, b, r, c, n = 4) => { // a pole from one point to another
    const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l)), 'YXZ')
    at(...a, () => turned(0, 0, 0, [[r, 0], [r, l]], n, c), e.y, 1, e.x, e.z)
  }
  return { rand, pick: (list) => list[Math.floor(rand() * list.length)], tri, quad, at, box, turned, ball, plate, tile, two, stick, to: (o) => (out = o) }
}

const PLANK = 0x844128
// Walls, floor and ceiling in the measures of the old room.
export const roomOf = (shop) => {
  const { w, d, bay = 0 } = shop
  return { w, d, bay, X: w / 2 - 0.24, back: -d / 2 + 0.3, front: d / 2 - 0.31, floor: 0.067, top: 4.63 }
}
function shell(b, R, L, front, rear) {
  const { w, d, bay, X, back, front: zf, floor, top } = R
  // `on(side, fn)`: drawing on a wall as if one stood before it: x to the right, y up, z out from it.
  const on = (side, fn) => (side === 'back' ? b.at(0, 0, back, fn) : side === 'left' ? b.at(-X, 0, 0, fn, Math.PI / 2) : side === 'right' ? b.at(X, 0, 0, fn, -Math.PI / 2) : b.at(0, 0, zf, fn, Math.PI))
  // One wall's paint from a to c: a dark foot, coloured fields in frames, a band under the ceiling.
  const paint = (a, c, fields = true) => {
    const l = c - a
    if (l < 0.1) return
    b.plate(a, c, floor, L.foot[1], 0.014, L.foot[0], 0.8, 1)
    b.box((a + c) / 2, L.foot[1], 0.02, l, 0.07, 0.04, L.line, 'f', 1)
    b.plate(a, c, 4.02, 4.3, 0.014, L.frieze ?? L.foot[0])
    b.plate(a, c, 3.95, 4.02, 0.02, L.line)
    if (!fields || !L.fields || l < 1.1) return
    const n = Math.max(1, Math.min(8, Math.round(l / L.wide))), e = l / n, y0 = L.foot[1] + 0.28, y1 = 3.68
    for (const i of range(n)) {
      const p = a + i * e + 0.17, q = a + (i + 1) * e - 0.17, c = L.fields[i % L.fields.length], u = (p + q) / 2
      b.plate(p, q, y0, y1, 0.014, L.edge)
      b.plate(p + 0.07, q - 0.07, y0 + 0.07, y1 - 0.07, 0.024, c, 0.9, 1.04)
      if (L.mark) b.at(u, (y0 + y1) / 2 + 0.2, 0.034, () => L.mark(b, i))
    }
  }
  b.to(rear)
  // (The walls have only their inner faces: with his back to one the lens stands behind it, and used to see nothing but its outside.)
  for (const s of [-1, 1]) b.box((s * w) / 2, 0, 0, 0.48, 4.8, d, L.wall, s < 0 ? 'r' : 'l', 0.9)
  b.box(0, 0, -d / 2, w, 4.8, 0.6, L.wall, 'f', 0.9)
  on('back', () => paint(-X, X))
  on('left', () => paint(-zf, -back))
  on('right', () => paint(back, zf))
  b.tile(0, 0, w, d, floor, L.ground)
  L.floor(b, R)
  b.to(front)
  for (const s of [-1, 1]) {
    const from = bay + s * 2, to = (s * w) / 2, l = Math.abs(to - from)
    if ((to - from) * s < 0.05) continue
    b.box((from + to) / 2, 0, d / 2, l, 4.7, 0.62, L.wall, s < 0 ? 'br' : 'bl', 0.9)
    on('front', () => { const p = -from, q = -s * X; paint(Math.min(p, q), Math.max(p, q)) })
    b.box(from + s * 0.09, floor, zf - 0.02, 0.18, 4.4, 0.09, PLANK, 'blr') // the door posts
  }
  b.box(bay, 4.36, d / 2, 4.1, 0.3, 0.5, PLANK, 'fbd', 1)
  // Boards under the ceiling, and the beams that carry them.
  b.box(0, top, 0, w, 0.24, d, 0xf5dfbc, 'fblrt')
  const n = Math.min(12, Math.round(d / 1.5)), k = Math.min(16, Math.round(w / 1.1))
  for (const i of range(k)) b.quad([-X + (2 * X * i) / k, top, back], [-X + (2 * X * (i + 1)) / k, top, back], [-X + (2 * X * (i + 1)) / k, top, zf], [-X + (2 * X * i) / k, top, zf], L.boards, 0.86 + 0.14 * b.rand())
  for (const i of range(n)) b.box(0, 4.4, back + ((zf - back) * (i + 0.5)) / n, 2 * X, 0.23, 0.2, L.beams ?? PLANK, 'fbd', 0.9)
  b.to(rear)
  return on
}
// The light in a shop. The ceiling keeps the sun out, and what the sky gives in a shadow is blue and a third as strong: the room lay
// under a grey veil. So in there it is warm and strong, and less of the sun's own, so that a street seen through the door stays as it was
// (lighting.js room, as in the great buildings: nothing outside changes for anyone who isn't in a shop).
const LIGHT = {
  day: { sun: 0xfff0d4, sunI: 1.5, hemiSky: 0xfff1dc, hemiGround: 0xffd8b0, hemiI: 2.3 },
  dusk: { sun: 0xff8f56, sunI: 0.9, hemiSky: 0xffd9ae, hemiGround: 0xd99a6c, hemiI: 1.9 },
  night: { sun: 0x9db6f2, sunI: 0.5, hemiSky: 0xffcf98, hemiGround: 0xb87a50, hemiI: 1.55 },
}
let lit = 0
export function shopLight(inside, dt) {
  lit = inside ? Math.min(1, lit + dt * 3) : Math.max(0, lit - dt * 3)
  return lit ? { looks: LIGHT, k: lit * lit * (3 - 2 * lit) } : null
}
// Each shop's own colours and order of goods. No two neighbours of a kind look alike: a shop differs in two things at least
// from each of the shops of its kind that are nearest to it (tests/rooms.test.js). Worked out for a kind the first time one is entered.
const NEXT = 3, kindOf = (s) => (DRAW[s.item || s.name] ? s.item || s.name : 'Domus'), styles = new Map()
const hash = (s) => (Math.imul(Math.round(s.x * 7.3 + 9000), 73856093) ^ Math.imul(Math.round(s.z * 7.3 + 9000), 19349663)) >>> 0
const styleFor = (kind, n) => { const c = CHOICES[kind], of = (list, k) => list[Math.floor(n / k) % list.length]; return { wall: of(c.wall, 1), foot: of(c.foot, 5), floor: of(c.floor, 23), counter: of(c.counter, 71), order: Math.floor(n / 331) % 4 } }
export const unlike = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]).length
export function styleOf(shop) {
  const kind = kindOf(shop)
  if (!styles.has(kind)) {
    const list = shops.filter((s) => kindOf(s) === kind), chosen = new Map(), by = new Map(list.map((s) => [s, new Set()]))
    for (const s of list) { // its nearest ones, and those it is one of the nearest to
      const best = []
      for (const o of list) {
        const far = (o.x - s.x) ** 2 + (o.z - s.z) ** 2
        if (o === s || (best.length === NEXT && far >= best[NEXT - 1][0])) continue
        best.push([far, o])
        best.sort((a, b) => a[0] - b[0])
        if (best.length > NEXT) best.pop()
      }
      for (const [, o] of best) by.get(s).add(o), by.get(o).add(s)
    }
    for (const s of list) {
      const near = [...by.get(s)].map((o) => chosen.get(o)).filter(Boolean)
      let n = hash(s) % 100003, style = styleFor(kind, n)
      for (let i = 0; i < 400 && near.some((o) => unlike(style, o) < 2); i++) style = styleFor(kind, (n += 7919))
      chosen.set(s, style)
    }
    styles.set(kind, chosen)
  }
  return styles.get(kind).get(shop) || styleFor(kind, hash(shop) % 100003)
}
export function draw(shop) {
  const b = pen(Math.round(shop.x * 7.3 + 5000) * 7919 + Math.round(shop.z * 7.3 + 5000)), front = { pos: [], col: [] }, rear = { pos: [], col: [] }
  for (const _ of range(3)) b.rand()
  const kind = kindOf(shop), style = styleOf(shop), L = looks[kind](style), R = { ...roomOf(shop), style }
  const on = shell(b, R, L, front, rear)
  DRAW[kind](b, { ...R, L, on, above: (fn) => { b.to(front); fn(); b.to(rear) } })
  return { front, rear, kind, style }
}
// Where he goes for a tap on something that stands in the shop he is in, or on its walls or ceiling: the free spot nearest to it on the
// customers' side of the counter. Null for the floor itself. at: { x, y, z } of the tap, y above the ground there.
export function before(shop, at) {
  if (at.y < 0.2) return null
  const [u, v] = toLocal(shop, at.x, at.z), R = Math.ceil(Math.hypot(shop.w, shop.d) / 2)
  let best = null, least = Infinity
  for (let x = Math.round(shop.x) - R; x <= shop.x + R; x++) for (let z = Math.round(shop.z) - R; z <= shop.z + R; z++) {
    if (!walkable(x, z) || shopAt({ x, z }) !== shop) continue
    const [a, b] = toLocal(shop, x, z)
    if (b < -2 || b > shop.d / 2 - 1.5) continue
    const far = Math.hypot(a - u, b - Math.max(v, -1.2))
    if (far < least) (least = far), (best = { x, z })
  }
  return best
}
const solid = ({ pos, col }) => {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return packGeometry(g)
}
// A mesh's shape, also for its depth-only double (thrift.js fadeGroup).
const shape = (m, g) => { for (const q of [m, ...m.children]) if (q === m || q.userData.depthTwin) q.geometry = g }
export function furnish(meshes, shop) {
  if (meshes[0].hull) return
  const made = draw(shop)
  meshes.forEach((m, i) => { m.hull = m.geometry; shape(m, solid(i ? made.rear : made.front)) })
}
export function strip(meshes) {
  for (const m of meshes) {
    if (!m.hull) continue
    m.geometry.dispose()
    shape(m, m.hull)
    m.hull = null
  }
}
