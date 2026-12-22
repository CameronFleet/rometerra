// The bigger city's terrace walls and cliffs (retaining.js), and what grows on the closed ground of its hills. Plain
// shapes at the right sizes until the kit's are here. Everything stands at its own heights (RIGID_BODY: not lifted by the
// ground), and each piece fades by itself, as a building does (view.js).
import * as T from 'three'
import { wallPieces, CAP } from './retaining.js'
import { PLAN } from './city-plan.js'
import { elevation } from './geography.js'
import { streetLines } from './world.js'
import { stairs, pointOn, rampAt, onStair } from './stairs.js'
import { padAt } from './junctions.js'
const roll = (x, z, n = 0) => { const v = Math.sin(x * 127.1 + z * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v) }
const STONE = [0xc9b48c, 0xbfa97f, 0xd2bf99], ROCK = [0xa08a69, 0x937d5e, 0xad9774], TURF = 0x9aa15f
export function buildTerraces(scene, cut) {
  if (!wallPieces.length && !PLAN?.planting.length) return
  const col = new T.Color()
  const shade = new T.Object3D()
  const buffer = () => {
    const pos = [], rgb = []
    const quad = (a, b, c, d, colour) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); col.set(colour); for (let i = 0; i < 6; i++) rgb.push(col.r, col.g, col.b) }
    const mesh = (material) => {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
      g.computeVertexNormals()
      const m = new T.Mesh(g, material)
      m.castShadow = m.receiveShadow = true
      return m
    }
    return { quad, mesh, pos }
  }
  const material = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
  material.defines = { ...material.defines, RIGID_BODY: 1 }
  const deep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  deep.defines = { RIGID_BODY: 1 }
  for (const q of wallPieces) {
    const { quad, mesh, pos } = buffer()
    // u: along the face from its middle; back: behind it; y: height.
    const P = (u, back, y) => [q.x + q.dx * u + q.dz * back, y, q.z + q.dz * u - q.dx * back]
    const n = Math.max(1, Math.round(q.l / (q.rock ? 2.6 : 2.4))), low = Math.min(...q.foot) - 0.5, tall = Math.max(...q.top) - low
    // How far back the top reaches: over the bank, but never on to a street.
    const deepAt = (t, most) => { for (let b = 0.2; b < most; b += 0.2) { const [x, , z] = P((t - 0.5) * q.l, b + 0.15, 0), s = streetLines.nearestPoint(x, z, 8); if ((s && s.d < 0.12) || padAt(x, z, 2.7)) return Math.max(0.05, b - 0.2) } return most }
    // Where a street runs through the line of a wall, the wall is open.
    const open = (t) => { const [x, , z] = P((t - 0.5) * q.l, 0.1, 0), s = streetLines.nearestPoint(x, z, 8); return !!(s && s.d < 0.12) || !!padAt(x, z, 2.7) || !!onStair(x, z, 0.3) }
    // (A slice's top is as deep at both its ends as it may be anywhere along it, and at its neighbours' near edges.)
    const deepest = (t, most) => Math.min(...[-1, -0.5, 0, 0.5, 1].map((k) => deepAt(Math.max(0, Math.min(1, t + k / n)), most)))
    const gap = (a, b) => [0, 0.2, 0.4, 0.6, 0.8, 1].some((k) => open(a + (b - a) * k))
    const topAt = (t) => q.top[0] + (q.top[1] - q.top[0]) * t + (q.rock ? 0.05 : 0.16)
    if (q.rock) {
      const rows = Math.max(2, Math.min(7, Math.round(tall / 3)))
      const V = (i, r) => {
        const t = i / n, u = (t - 0.5) * q.l, h = r / rows, y = low + (topAt(t) - low) * h, [x, , z] = P(u, 0, 0)
        // Leaning back a little and uneven, but true at both ends, where the next piece meets it, and never past the cap.
        const edge = i === 0 || i === n ? 0 : 1
        return P(u + edge * (roll(x, z, r) - 0.5) * 0.9, h * 0.5 + edge * (roll(x, z, r + 9) - 0.35) * 1.1 * (r < rows ? 1 : 0.3), y + (r && r < rows ? edge * (roll(x, z, r + 20) - 0.5) * tall / rows * 0.5 : 0))
      }
      for (let i = 0; i < n; i++) {
        if (gap(i / n, (i + 1) / n)) continue
        for (let r = 0; r < rows; r++) quad(V(i, r), V(i + 1, r), V(i + 1, r + 1), V(i, r + 1), ROCK[Math.floor(roll(q.x + i, q.z, r) * 3)])
        quad(V(i, rows), V(i + 1, rows), P(((i + 1) / n - 0.5) * q.l, deepest((i + 1) / n, 3.4), topAt((i + 1) / n)), P((i / n - 0.5) * q.l, deepest(i / n, 3.4), topAt(i / n)), TURF)
      }
    } else {
      for (let i = 0; i < n; i++) {
        if (gap(i / n, (i + 1) / n)) continue
        const a = (i / n - 0.5) * q.l, b = ((i + 1) / n - 0.5) * q.l, ya = topAt(i / n), yb = topAt((i + 1) / n), ka = deepest(i / n, CAP + 1.5), kb = deepest((i + 1) / n, CAP + 1.5)
        const courses = Math.max(2, Math.round((ya - low) / 0.65))
        for (let r = 0; r < courses; r++) quad(P(a, 0, low + ((ya - low) * r) / courses), P(b, 0, low + ((yb - low) * r) / courses), P(b, 0, low + ((yb - low) * (r + 1)) / courses), P(a, 0, low + ((ya - low) * (r + 1)) / courses), STONE[(r * 2 + i + Math.floor(q.x)) % 3 & 3] || STONE[0])
        // The cap: a stone edge that stands out a hand's breadth, then the terrace's own ground over the bank.
        quad(P(a, -0.12, ya), P(b, -0.12, yb), P(b, Math.min(0.7, kb), yb), P(a, Math.min(0.7, ka), ya), 0xe0d3b4)
        quad(P(a, -0.12, ya - 0.22), P(b, -0.12, yb - 0.22), P(b, -0.12, yb), P(a, -0.12, ya), 0xd2c29e)
        if (ka > 0.7 || kb > 0.7) quad(P(a, 0.7, ya - 0.05), P(b, 0.7, yb - 0.05), P(b, Math.max(0.7, kb), yb - 0.14), P(a, Math.max(0.7, ka), ya - 0.14), 0xc4a97c)
      }
    }
    for (const [t, on] of [[0, q.first], [1, q.last]]) if (on && !open(t)) {
      const u = (t - 0.5) * q.l, y = topAt(t)
      const k = deepest(t, CAP + 1.5)
      quad(P(u, 0, low), P(u, k, low), P(u, k, y - 0.1), P(u, 0, y - 0.02), q.rock ? ROCK[0] : STONE[1])
    }
    if (!pos.length) continue
    const g = new T.Group(), m = mesh(material)
    m.customDepthMaterial = deep
    g.name = q.id
    m.name = 'terrace'
    g.add(m)
    scene.add(g)
    const base = Math.min(...q.foot), h = Math.max(...q.top) - base
    const [bx, , bz] = P(0, 0.9, 0)
    cut.push({ g, mesh: m, shade, k: 'terrace', shell: true, terrace: true, x: q.x, z: q.z, w: Math.abs(q.dx) * q.l + 2, d: Math.abs(q.dz) * q.l + 2, h, yaw: 0, boxes: [{ x: bx, z: bz, w: q.l, d: CAP, h, base, yaw: q.yaw }] })
  }
  // Would something this high and wide stand before somebody on a stair, seen from behind him, on his way up or down?
  // The lens is up to 27 m off and looks down at him: the sight line climbs at least a quarter as fast as it goes back.
  const looks = stairs.flatMap((o) => Array.from({ length: Math.ceil(o.len / 1.5) }, (_, i) => { const q = pointOn(o, Math.min(o.len, i * 1.5)); return { ...q, y: rampAt(o, Math.min(o.len, i * 1.5)) } }))
  const hides = (x, z, top, wide) => looks.some((q) => {
    const a = x - q.x, b = z - q.z, along = Math.abs(a * q.dx + b * q.dz), side = Math.abs(b * q.dx - a * q.dz)
    return Math.hypot(a, b) < 6 + wide || (along < 27 && side < wide + 1 + along * 0.06 && top > q.y + along * 0.25)
  })
  // Bushes and trees on the planted and steep ground: a few plain shapes, one mesh for each patch.
  const within = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [p, r] = poly[j]; if (b > z !== r > z && x < ((p - a) * (z - b)) / (r - b) + a) c = !c } return c }
  const green = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })
  green.defines = { ...green.defines, RIGID_BODY: 1 }
  for (const { kind, poly, holes = [] } of PLAN.planting) {
    const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]), { quad, mesh, pos } = buffer()
    const cone = (x, y, z, r0, r1, h, colour, sides = 6) => {
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * 6.2832, b = ((i + 1) / sides) * 6.2832, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)]
        quad([x + A[0] * r0, y, z + A[1] * r0], [x + B[0] * r0, y, z + B[1] * r0].map((v) => v), [x + B[0] * r1, y + h, z + B[1] * r1], [x + A[0] * r1, y + h, z + A[1] * r1], colour)
        if (r1 > 0.05) quad([x, y + h * 1.12, z], [x + A[0] * r1, y + h, z + A[1] * r1], [x + B[0] * r1, y + h, z + B[1] * r1], [x, y + h * 1.12, z], colour)
      }
    }
    const step = { cypress: 4, 'umbrella pine': 9, vines: 2.6, 'kitchen garden': 2.4 }[kind] || 5.5
    for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) for (let z = Math.min(...zs) + step / 2; z < Math.max(...zs); z += step) {
      const loose = kind === 'vines' || kind === 'kitchen garden' ? 0 : step * 0.6, X = x + (roll(x, z) - 0.5) * loose, Z = z + (roll(x, z, 1) - 0.5) * loose
      if (!within(poly, X, Z) || holes.some((h) => within(h, X, Z)) || pos.length > 200000) continue
      const y = elevation(X, Z) - 0.1, k = 0.8 + roll(X, Z, 2) * 0.5
      // Nothing tall by a stair, or anywhere between the lens and somebody on one.
      if (kind === 'cypress' && hides(X, Z, y + 7 * k, 1.6) || kind === 'umbrella pine' && hides(X, Z, y + 6.5 * k, 3.6)) continue
      if (kind === 'cypress') cone(X, y, Z, 0.75 * k, 0.05, 6.5 * k, 0x3f5b3a)
      else if (kind === 'umbrella pine') cone(X, y, Z, 0.22, 0.16, 5 * k, 0x6d4a31, 5), cone(X, y + 4.8 * k, Z, 1.2 * k, 2.8 * k, 1.1, 0x4f7040, 7)
      else if (kind === 'vines') cone(X, y, Z, 0.5, 0.35, 1.1, 0x7d8f45, 5)
      else if (kind === 'kitchen garden') cone(X, y, Z, 0.45, 0.25, 0.4, roll(X, Z, 3) > 0.5 ? 0x86994f : 0x6f8a47, 5)
      else if (roll(X, Z, 4) < 0.5) cone(X, y, Z, 0.9 * k, 0.6 * k, 0.8 * k, [0x7f8d4e, 0x8c9656, 0x72824a][Math.floor(roll(X, Z, 5) * 3)])
      else if (kind === 'rough rock') cone(X, y - 0.2, Z, 1.1 * k, 0.5 * k, 0.8 * k, ROCK[Math.floor(roll(X, Z, 6) * 3)], 5)
    }
    if (!pos.length) continue
    const m = mesh(green)
    m.customDepthMaterial = deep
    m.name = 'planting'
    scene.add(m)
  }
}
