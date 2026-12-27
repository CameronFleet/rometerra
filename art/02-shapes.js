function stand(g){
 g.traverse(m=>{if(m.material===material)m.material=rigid})
 g.updateMatrix=function(){
 T.Object3D.prototype.updateMatrix.call(this)
 anchor.copy(this.position)
 if(this.parent)anchor.applyMatrix4(this.parent.matrixWorld)
 groundMatrix(this.matrix,anchor.x,anchor.z)
 }
 return g
}
let pos = [],
  colors = []
// M3 trim: while the city itself is built its pieces go to dense.js (shared corners, typed arrays); people, animals
// and whatever is made later still use the two lists above.
let dense = false
const placed = () => (dense ? bench.corners() * 3 : pos.length) // floats so far
const floats = () => (dense ? bench.positions() : pos)
const shapes = new Map(),
  welded = new Map()
// The sun's shadow box (view.js: 372 by 480 m about the Forum, seen from (-172, 285, 130)), with room for the hills and
// the tallest roofs: is a round plot wholly outside it?
export const sunless = (x, z, r) => Math.abs(0.603 * x + 0.798 * z) - r > 190 || Math.abs(0.636 * x - 0.48 * z) - r > 300
const corner = new T.Vector3(),
  turn = new T.Quaternion(),
  euler = new T.Euler(),
  tints = new Map()
const tint = (hex) => {
  if (typeof hex !== 'number') return new T.Color(hex)
  if (!tints.has(hex)) tints.set(hex, new T.Color(hex))
  return tints.get(hex)
}
// While this is on, nothing is drawn: the old plants still take their random numbers, so that nothing after them moves (plants.js draws the new ones).
let mute = false,
  muted = 0 // shapes not drawn so far
export const seen = { shape: null } // tests/plants.test.js looks on here at every shape as it is drawn
function shape(id, make, x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0) {
  if (mute) return void muted++
  seen.shape?.(id, x, y, z, w, h, d, color)
  if (!shapes.has(id)) {
    const g = make()
    shapes.set(id, (g.index ? g.toNonIndexed() : g).getAttribute('position'))
  }
  const p = shapes.get(id).array,
    c = tint(color),
    v = corner,
    turned = rx || ry || rz
  if (turned) turn.setFromEuler(euler.set(rx, ry, rz, 'YXZ')) // once, not at every corner
  if (dense) {
    if (!welded.has(id)) welded.set(id, bench.weld(p))
    return bench.part(welded.get(id), x, y, z, w, h, d, c, turned ? turn : null)
  }
  for (let i = 0; i < p.length; i += 3) {
    v.set(p[i] * w, p[i + 1] * h, p[i + 2] * d)
    if (turned) v.applyQuaternion(turn)
    pos.push(x + v.x, y + v.y, z + v.z)
    colors.push(c.r, c.g, c.b)
  }
}
// Closed radial bay. Adjacent bays share the exact rim points even on an ellipse.
function wedge(points, y, height, color) {
  if (mute) return void muted++
  const c = new T.Color(color)
  const corners = points.map(([x, z], i) => [x, Array.isArray(y) ? y[i] : y, z])
  const [[x, , z], [u, , v], [a, , b]] = corners
  if ((u - x) * (b - z) > (v - z) * (a - x)) corners.reverse()
  const top = corners.map(([x, y, z]) => [x, y + height, z])
  if (dense) {
    bench.bay(corners, top, c, !Array.isArray(y))
    return
  }
  function face(a, b, c1, d) {
    pos.push(...a, ...b, ...c1, ...a, ...c1, ...d)
    for (let i = 0; i < 6; i++) colors.push(c.r, c.g, c.b)
  }
  face(...top)
  face(...corners.slice().reverse())
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    face(corners[i], corners[j], top[j], top[i])
  }
}
// B5: two walls sharing one plane flicker. While a building is drawn (`apart()` to `together()`), each square box is
// checked against those before it: a face in the same plane as another colour's, overlapping it, moves out 1.5 cm.
let planes = null
const apart = () => (planes = new Map())
const together = () => (planes = null)
const GAP = 0.015
function part(b, color) {
  // b: [x0, x1, y0, y1, z0, z1]
  for (let k = 0; k < 6; k++) {
    if (k === 2) continue // never seen from below
    const axis = k >> 1,
      out = k & 1 ? 1 : -1,
      [p, q] = axis === 0 ? [2, 4] : axis === 1 ? [0, 4] : [0, 2]
    for (let tries = 0; tries < 5; tries++) {
      const cell = Math.round(b[k] * 100)
      let hit = false
      for (let n = -1; n < 2 && !hit; n++)
        for (const o of planes.get((cell + n) * 8 + k) || [])
          if (o.color !== color && Math.abs(o.b[k] - b[k]) < 0.01) {
            const u = Math.min(o.b[p + 1], b[p + 1]) - Math.max(o.b[p], b[p]),
              v = Math.min(o.b[q + 1], b[q + 1]) - Math.max(o.b[q], b[q])
            if (u > 0.03 && v > 0.03 && u * v > 0.05) {
              hit = true
              break
            }
          }
      if (!hit) break
      b[k] += out * GAP
    }
  }
  const entry = { b, color }
  for (let k = 0; k < 6; k++) {
    if (k === 2) continue
    const key = Math.round(b[k] * 100) * 8 + k
    planes.has(key) ? planes.get(key).push(entry) : planes.set(key, [entry])
  }
}
const unitBox = () => new T.BoxGeometry()
function box(x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0) {
  if (planes && !rz && !ry && !rx && w > 0 && h > 0 && d > 0) {
    const b = [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]
    part(b, color)
    x = (b[0] + b[1]) / 2
    w = b[1] - b[0]
    y = (b[2] + b[3]) / 2
    h = b[3] - b[2]
    z = (b[4] + b[5]) / 2
    d = b[5] - b[4]
  }
  shape('box', unitBox, x, y, z, w, h, d, color, rz, ry, rx)
}
// M3: on the open ground, a box that stands on it or lies in it has no underside (nobody can see it).
const openBox = () => {
  const g = new T.BoxGeometry().toNonIndexed(),
    n = g.attributes.normal,
    p = g.attributes.position
  const keep = []
  for (let i = 0; i < p.count; i++) if (n.getY(i) > -0.5) keep.push(p.getX(i), p.getY(i), p.getZ(i))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(keep, 3))
}
function slab(x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0) {
  if (rz || rx || y - h / 2 > 0.06) return box(x, y, z, w, h, d, color, rz, ry, rx)
  shape('slab', openBox, x, y, z, w, h, d, color, 0, ry)
}
// A gable: a triangle w wide and h high, d deep along z, standing on y (its foot, not its middle).
const wedgeShape = () => {
  const g = new T.BufferGeometry()
  const L = [-0.5, 0], R = [0.5, 0], P = [0, 1]
  const tri = (...v) => v.flat()
  const f = (q) => [...q, 0.5], b = (q) => [...q, -0.5]
  g.setAttribute('position', new T.Float32BufferAttribute(tri(f(L), f(R), f(P), b(R), b(L), b(P), f(R), b(R), b(P), f(R), b(P), f(P), b(L), f(L), f(P), b(L), f(P), b(P), b(L), b(R), f(R), b(L), f(R), f(L)), 3))
  return g
}
const prism = (x, y, z, w, h, d, c, ry = 0) => shape('prism', wedgeShape, x, y, z, w, h, d, c, 0, ry)
const rock = (x, y, z, w, h, d, c, r = 0, angle = 0) =>
  shape('rock', () => new T.DodecahedronGeometry(1), x, y, z, w, h, d, c, r, angle)
function cyl(x, y, z, r, h, c, n = 12, ratio = 1, rot = 0, angle = 0, tilt = 0) {
  shape(n + ':' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, n), x, y, z, r, h, r, c, rot, angle, tilt)
}
// Turn +Z onto the track or across a stall and keep the lot in one batch.
function yardHorse(x, y, z, coat, team = 0) {
  const [[g]] = horse(coat, { cart: !!team, frame: team ? 2 : -1, trot: !!team })
  if (mute) return void muted++
  const { position: p, color: c } = g.attributes
  const facing = team || 1
  if (dense) {
    for (let i = 0; i < p.count; i += 3)
      bench.loose([0, 1, 2].flatMap((k) => [x + facing * p.getZ(i + k), y + p.getY(i + k), z - facing * p.getX(i + k)]), { r: c.getX(i), g: c.getY(i), b: c.getZ(i) }, false)
    return
  }
  for (let i = 0; i < p.count; i++) {
    pos.push(x + facing * p.getZ(i), y + p.getY(i), z - facing * p.getX(i))
    colors.push(c.getX(i), c.getY(i), c.getZ(i))
  }
}
// One flat triangle of points [x, z, y] facing up or out (landscape.js).
function solid(points, color) {
  if (mute) return void muted++
  const c = new T.Color(color)
  if (dense) return bench.loose([points[0], points[2], points[1]].flatMap(([x, z, y]) => [x, y, z]), c)
  for (const [x, z, y] of [points[0], points[2], points[1]]) pos.push(x, y, z), colors.push(c.r, c.g, c.b)
}
// Triangles by hand: corners [x, y, z], seen from outside counter-clockwise.
const tri = (a, b, c, col) => solid([a, c, b].map(([x, y, z]) => [x, z, y]), col)
const quad = (a, b, c, d, col) => (tri(a, b, c, col), tri(a, c, d, col))
// A body from rings along it, hind end first: [y, z, half width, half height, lean]; col: one colour, or one for each stretch.
function loft(rings, col, n = 8) {
  const P = rings.map(([y, z, w, h, lean = 0]) => Array.from({ length: n }, (_, k) => { const a = ((k + 0.5) / n) * 2 * pi; return [Math.cos(a) * w, y + Math.sin(a) * h * Math.cos(lean), z - Math.sin(a) * h * Math.sin(lean)] }))
  const of = (k) => (Array.isArray(col) ? col[Math.min(k, col.length - 1)] : col)
  for (let k = 0; k + 1 < P.length; k++) for (let m = 0; m < n; m++) quad(P[k][m], P[k][(m + 1) % n], P[k + 1][(m + 1) % n], P[k + 1][m], of(k))
  for (let m = 1; m + 1 < n; m++) tri(P[0][0], P[0][m + 1], P[0][m], of(0)), tri(P.at(-1)[0], P.at(-1)[m], P.at(-1)[m + 1], of(P.length))
}
// A wheel of radius r about the x axis: a rim of `n` felloes with an iron tyre, spokes, a hub.
function wheel(r, w, spokes, rim, hub) {
  const n = r > 0.4 ? 14 : 10, q = r - rim, at = (k, R, x) => [x, Math.sin((k / n) * 2 * pi) * R, Math.cos((k / n) * 2 * pi) * R]
  for (let k = 0; k < n; k++) {
    quad(at(k, r, w), at(k, r, -w), at(k + 1, r, -w), at(k + 1, r, w), 0x4a4540)
    quad(at(k + 1, q, w), at(k + 1, q, -w), at(k, q, -w), at(k, q, w), shadow)
    const c = k % 2 ? wood : 0x8a4a30
    quad(at(k, q, w), at(k, r, w), at(k + 1, r, w), at(k + 1, q, w), c)
    quad(at(k + 1, q, -w), at(k + 1, r, -w), at(k, r, -w), at(k, q, -w), c)
  }
  for (let j = 0; j < spokes / 2; j++) box(0, 0, 0, w * 0.9, 0.055, q * 1.93, trim, 0, 0, (j * 2 * pi) / spokes)
  cyl(0, 0, 0, hub, w * 3.4, wood, 7, 0.85, pi / 2)
}
// City walls and old gates: squared tufa blocks with staggered joints, from one small texture instead of geometry.
let ashlarMat
function ashlar(m) {
  ashlarMat ??= (() => {
    const map = surface((c, n) => {
      c.fillStyle = '#a89c86'
      c.fillRect(0, 0, n, n)
      const rows = 8,
        h = n / rows
      for (let j = 0; j < rows; j++)
        for (let i = -1; i < 4; i++) {
          const w = n / 4,
            t = ((i * 5 + 5 + j * 3) % 7) / 7,
            v = 226 + Math.round(t * 29)
          c.fillStyle = `rgb(${v},${v - 3},${v - 10 + ((i + j) % 3) * 4})`
          for (const o of [0, n]) c.fillRect((i + (j % 2) / 2) * w + 2 + o, j * h + 2, w - 3, h - 3)
        }
    }, 512)
    map.wrapS = map.wrapT = T.RepeatWrapping
    const mat = material.clone()
    mat.map = map
    return mat
  })()
  const p = m.geometry.attributes.position,
    q = m.geometry.attributes.normal,
    uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(q.getX(i)),
      ny = Math.abs(q.getY(i)),
      nz = Math.abs(q.getZ(i))
    uv[i * 2] = (nx > nz && nx > ny ? p.getZ(i) : p.getX(i)) / 5
    uv[i * 2 + 1] = (ny > nx && ny > nz ? p.getZ(i) : p.getY(i)) / 5
  }
  m.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
  m.material = ashlarMat
  return m
}
// Open ground, but not where a stall of yards.js stood that has gone: what is placed here keeps its place.
const walkable = (x, z) => openGround(x, z) && !wasStall(x, z)
export const freed = [] // [from, before]: numbers kept free for figures that aren't built any more (their baked pieces lie unused)
const passed = () => freed.push([pieces, ++pieces]) // (a kit draws this one)
let own = false // while a shop's room is made: its copies all over the city share its shapes, so they are never the distant versions, which are filled in only near the first room
let pieces = 0 // the city's meshes are numbered as they are built, for the baked ones (stream-baked.js)
function batch(parent, x = 0, y = 0, z = 0, mat = material) {
  const piece = dense ? pieces++ : -1,
    built = dense ? bench.corners() : 0
  const geom = dense ? (!own && bakedPiece(piece, bench)) || bench.finish() : new T.BufferGeometry()
  if (!dense) {
    geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geom.computeVertexNormals()
    packGeometry(geom) // M3: bytes for normals and colours, before the next batch is built
  }
  const m = new T.Mesh(geom, mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  if (dense) return Object.assign(m.userData, { piece, built }), m
  pos = []
  colors = []
  return m
}
function surface(draw, size = 256) {
  // Geometry can be built without a canvas in Node.
  if (typeof document === 'undefined') return new T.Texture()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  const tx = new T.CanvasTexture(canvas)
  tx.colorSpace = T.SRGBColorSpace
  return tx
}
const shade = surface((ctx, n) => {
  const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  g.addColorStop(0, '#36152799')
  g.addColorStop(0.65, '#481c273d')
  g.addColorStop(1, '#51283300')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, n, n)
})
const spotMat = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })
const plane = new T.PlaneGeometry()
// Use the street material so the first drop needs no new shader program.
export function purse(scene) {
  rock(0, 0, 0, 0.42, 0.36, 0.37, 0xda8b36)
  cyl(0, 0.32, 0, 0.14, 0.18, wood, 8)
  cyl(0, 0.4, 0, 0.19, 0.07, gold, 8)
  cyl(0, 0.48, 0, 0.25, 0.14, 0xc97533, 8, 0.65)
  for (const side of [-1, 1]) rock(side * 0.19, 0.23, 0, 0.11, 0.094, 0.12, gold)
  const pouch = batch(scene)
  pouch.castShadow = false
  return stand(pouch)
}
// Wider than this, a soft shadow is only a dark sheet over the ground (both circuses had one): the building's own
// cast shadow does the work, and the sheet is left empty.
export const WIDEST = 32
const nothing = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([], 3))
export function spot(group, x, z, w, d, yaw = 0) {
  const m = new T.Mesh(Math.max(w, d) > WIDEST ? nothing : plane, spotMat)
  m.rotation.order = 'YXZ'
  m.rotation.y = yaw
  m.rotation.x = -pi / 2
  m.scale.set(w, d, 1)
  m.position.set(x, 0.054, z)
  group.add(m)
  return m
}
const banner = surface((c, n) => {
  c.scale(n / 256, n / 256)
  c.fillStyle = '#af1820'
  c.fillRect(0, 0, 256, 256)
  c.fillStyle = '#ffcb57'
  for (const x of [7, 243]) c.fillRect(x, 0, 5, 256)
  c.font = 'bold 57px Georgia'
  c.textAlign = 'center'
  c.fillText('SPQR', 128, 175)
  c.fillRect(32, 193, 192, 3)
  for (const side of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const a = 0.36 + j * 0.4
      c.beginPath()
      c.ellipse(128 + side * 54 * Math.sin(a), 68 + 42 * Math.cos(a), 19, 8, side * (0.32 - a), 0, tau)
      c.fill()
    }
  c.fillRect(30, 223, 196, 7)
})
const bannerMat = new T.MeshStandardMaterial({ map: banner })
