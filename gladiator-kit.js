// The types of gladiator, as models: helmet, guards, greaves, belt and cloth, weapon and shield of each.
//   const rig = person('hero', false, baseKit('murmillo'), true)   a bare fighter to dress (person: art.js)
//   dressAs(rig, 'murmillo', { feathers: 2 })                      in his kit; again with another type to change
//   undress(rig)                                                   as he was
// Options: helmet, shield (false: put down); feathers 0 to 4 (rank); cloth (a colour: Lucius's own is teal); wood (the yard).
// Every piece is melted into the limb that wears it, so a dressed man costs no more draws than a plain one, and he walks,
// strikes and salutes as he did. rig.weapon and rig.buckler are the moving pieces; the net is bout-net-view.js's.
// What is known of each piece and what is ours: at the end of the file.
import * as T from 'three'

const { sin, cos, PI, max, min, abs, sqrt, sign } = Math
const NECK = 1.52 // the head's pivot in his own frame (art.js)
const BRONZE = 0xcf9040, BRIGHT = 0xf0c25c, DEEP = 0x8a5626, STEEL = 0xb1ccdb, EDGE = 0xe2edf3, IRON = 0x71838f, GAP = 0x241612, LINEN = 0xf0dfba, FOLD = 0xc9ab78, HIDE = 0x6b3522, IVORY = 0xfff1d2

// ---- A small bench: shapes gathered as loose corners with a colour each.
const v = new T.Vector3(), m4 = new T.Matrix4(), turn = new T.Euler(), tone = new T.Color()
function bench() {
  const pos = [], col = []
  const put = (geo, m, tint, bend) => {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, two = Array.isArray(tint)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      if (bend) bend(v)
      if (m) v.applyMatrix4(m)
      pos.push(v.x, v.y, v.z)
      const face = two ? (g.groups.find((q) => i >= q.start && i < q.start + q.count)?.materialIndex ? 1 : 0) : 0
      tone.set(two ? tint[face] : tint)
      col.push(tone.r, tone.g, tone.b)
    }
    if (g !== geo) g.dispose()
    geo.dispose()
  }
  const at = (x, y, z, rx = 0, ry = 0, rz = 0) => m4.makeRotationFromEuler(turn.set(rx, ry, rz, 'YXZ')).setPosition(x, y, z)
  const b = {
    pos, col,
    box: (x, y, z, w, h, d, c, rx, ry, rz) => put(new T.BoxGeometry(w, h, d), at(x, y, z, rx, ry, rz), c),
    // r: at the top, at the foot.
    cyl: (x, y, z, r, h, c, { n = 10, open = false, rx, ry, rz } = {}) => put(new T.CylinderGeometry(r[0] ?? r, r[1] ?? r, h, n, 1, open), at(x, y, z, rx, ry, rz), c),
    ball: (x, y, z, w, h, d, c, n = 8, rows = 5, rx, ry, rz) => put(new T.SphereGeometry(1, n, rows).scale(w, h, d), at(x, y, z, rx, ry, rz), c),
    ring: (x, y, z, r, tube, c, { n = 12, rx, ry, rz, arc } = {}) => put(new T.TorusGeometry(r, tube, 4, n, arc), at(x, y, z, rx, ry, rz), c),
    // A flat piece cut from an outline: [[u, v], ...], t thick. plane 'xy' faces him, 'zy' stands along him (u: forward).
    slab(outline, t, c, { plane = 'xy', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, bend } = {}) {
      const s = new T.Shape(outline.map(([a, h]) => new T.Vector2(a, h)))
      const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2)
      if (plane === 'zy') g.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1))
      put(g, at(x, y, z, rx, ry, rz), c, bend)
    },
    // A turned wall: rows [[r, y], ...] from angle a0 to a1 (0: in front of him). c: a colour, or (step, row) => colour, null: open.
    shell(rows, c, { a0 = -PI, a1 = PI, n = 14, sx = 1, sz = 1, x = 0, z = 0 } = {}) {
      const q = (i, j) => { const a = a0 + ((a1 - a0) * i) / n, [r, y] = typeof rows === 'function' ? rows(j, a) : rows[j]; return [x + r * sx * sin(a), y, z + r * sz * cos(a)] }
      const count = typeof rows === 'function' ? rows.count : rows.length
      for (let j = 0; j < count - 1; j++) for (let i = 0; i < n; i++) {
        const t = typeof c === 'function' ? c(i, j) : c
        if (t === null) continue
        b.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), t)
      }
    },
    quad(a, d, e, f, c) {
      tone.set(c)
      for (const p of [a, d, e, a, e, f]) pos.push(...p), col.push(tone.r, tone.g, tone.b)
    },
    // A feather: a leaf with a rib, standing on (x, y, z).
    feather(x, y, z, h, w, c, { rx = 0, ry = 0, rz = 0, rib = 0xffffff } = {}) {
      b.slab([[-w * 0.25, 0], [w * 0.25, 0], [w * 0.5, h * 0.4], [w * 0.5, h * 0.72], [0, h], [-w * 0.5, h * 0.72], [-w * 0.5, h * 0.4]], 0.045, c, { x, y, z, rx, ry, rz })
      const k = new T.BoxGeometry(w * 0.16, h * 0.86, 0.075).translate(0, h * 0.43, 0)
      put(k, at(x, y, z, rx, ry, rz), rib)
    },
    // Loose corners as arrays: what dressAs melts in.
    done: () => ({ pos: new Float32Array(pos), col: new Float32Array(col) }),
  }
  return b
}
const mesh = ({ pos, col }) => {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('color', new T.BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

// ---- Helmets. Written at his own height (eyes 1.845, crown 2.3); dressAs brings them down to the head's pivot.
const bowl = (b, c, r = 0.53, top = 2.47, sz = 0.98) => b.shell([[r, 1.95], [r * 0.99, 2.1], [r * 0.87, 2.28], [r * 0.58, 2.41], [0.02, top]], c, { n: 14, sz })
// The broad brim, as on the bronzes from Pompeii: arched high over the brow, swept down and out past the ears, low behind.
function brim(b, c, edge, { front = 0.8, side = 0.7, back = 0.78, arch = 0.36 } = {}) {
  const f = (a) => ((1 + cos(a)) / 2) ** 1.2
  const out = (a) => side + ((cos(a) > 0 ? front : back) - side) * cos(a) ** 2
  const y = (a) => 1.76 + arch * f(a), low = (a) => 0.11 * (1 - f(a)) - 0.02 * f(a)
  const at = (list) => Object.assign((j, a) => list[j](a), { count: list.length })
  b.shell(at([(a) => [0.5, y(a) + 0.03], (a) => [0.62, y(a) - low(a) * 0.35], (a) => [out(a), y(a) - low(a)]]), c, { n: 22 })
  b.shell(at([(a) => [out(a) - 0.01, y(a) + 0.03 - low(a)], (a) => [out(a) + 0.035, y(a) - low(a)], (a) => [out(a) - 0.01, y(a) - 0.045 - low(a)], (a) => [0.5, y(a) - 0.03]]), edge, { n: 22 })
}
// The face covered: plates from ear to ear, and a grille where the eyes are.
function visor(b, c, edge, grille = 'wide') {
  const lower = [[0.515, 2.06], [0.525, 1.74], [0.49, 1.6], [0.33, 1.42]]
  b.shell(lower, (i, j) => (grille === 'wide' && j === 0 && i > 1 && i < 10 ? null : c), { a0: -1.95, a1: 1.95, n: 12 })
  b.shell([[0.48, 2.0], [0.515, 1.9], [0.52, 1.72], [0.47, 1.56]], c, { a0: 1.9, a1: 2 * PI - 1.9, n: 8 })
  b.shell([[0.33, 1.42], [0.36, 1.39]], edge, { a0: -1.95, a1: 1.95, n: 12 })
  b.slab([[0.5, 1.76], [0.565, 1.76], [0.535, 1.6], [0.385, 1.38], [0.32, 1.42], [0.47, 1.6]], 0.07, edge, { plane: 'zy' })
  if (grille === 'wide') {
    b.shell([[0.49, 2.06], [0.49, 1.74]], GAP, { a0: -1.32, a1: 1.32, n: 8 })
    for (let i = -4; i <= 4; i++) { const a = i * 0.27; const top = min(2.05, 1.77 + 0.36 * ((1 + cos(a)) / 2) ** 1.2); b.box(0.525 * sin(a), (1.74 + top) / 2, 0.525 * cos(a), i ? 0.03 : 0.07, top - 1.74, 0.03, edge, 0, a) }
    for (const y of [1.81, 1.89, 1.97]) b.shell([[0.54, y + 0.013], [0.54, y - 0.013]], edge, { a0: y > 1.9 ? -1 : -1.3, a1: y > 1.9 ? 1 : 1.3, n: 8 })
    b.shell([[0.535, 1.775], [0.555, 1.74]], edge, { a0: -1.35, a1: 1.35, n: 8 })
  } else {
    // Two round windows, barred.
    const r = grille.r ?? 0.155, a = grille.a ?? 0.42
    for (const s of [-1, 1]) {
      const x = 0.535 * sin(a) * s, z = 0.535 * cos(a), rr = { rx: PI / 2, ry: 0 }
      const m = new T.Matrix4().makeRotationY(s * a).setPosition(x, 1.845, z)
      b.disc(m, r, GAP, edge, grille.bars ?? 2, grille.trim)
    }
  }
}
function face(b) {
  // (bench has no disc of its own: a round window or stud set in a wall, facing out of `m`.)
  b.disc = (m, r, c, edge, bars = 0, trim = 1.24) => {
    const p = (x, y, z) => v.set(x, y, z).applyMatrix4(m).toArray(), n = 10
    for (let i = 0; i < n; i++) {
      const [a, d] = [i, i + 1].map((k) => (k * 2 * PI) / n + PI / n)
      b.quad(p(0, 0, 0.012), p(r * cos(a), r * sin(a), 0.012), p(r * cos(d), r * sin(d), 0.012), p(0, 0, 0.012), c)
      b.quad(p(r * cos(a), r * sin(a), 0.045), p(r * trim * cos(a), r * trim * sin(a), 0.03), p(r * trim * cos(d), r * trim * sin(d), 0.03), p(r * cos(d), r * sin(d), 0.045), edge)
      b.quad(p(r * trim * cos(a), r * trim * sin(a), 0.03), p(r * (trim + 0.04) * cos(a), r * (trim + 0.04) * sin(a), -0.04), p(r * (trim + 0.04) * cos(d), r * (trim + 0.04) * sin(d), -0.04), p(r * trim * cos(d), r * trim * sin(d), 0.03), edge)
    }
    for (let i = 0; i < bars; i++) for (const up of [0, 1]) {
      const u = r * 0.66 * (i - (bars - 1) / 2), h = sqrt(r * r - u * u), w = 0.011
      const q = up ? [[u - w, -h], [u + w, -h], [u + w, h], [u - w, h]] : [[-h, u - w], [h, u - w], [h, u + w], [-h, u + w]]
      b.quad(...q.map(([x, y]) => p(x, y, 0.036)), edge)
    }
  }
  return b
}
// The face left open: cheek plates and a guard behind.
function cheeks(b, c, edge) {
  for (const s of [-1, 1]) {
    b.slab([[-0.17, 0.2], [0.15, 0.2], [0.16, 0.02], [0.06, -0.12], [0.1, -0.24], [-0.02, -0.3], [-0.17, -0.1]], 0.05, [c, edge], { x: s * 0.44, y: 1.83, z: 0.17, ry: s * 1.02, bend: (p) => (p.x *= -s) })
  }
  b.shell([[0.53, 1.98], [0.52, 1.74], [0.62, 1.58]], c, { a0: 1.95, a1: 2 * PI - 1.95, n: 8 })
  b.shell([[0.62, 1.58], [0.64, 1.54]], edge, { a0: 1.95, a1: 2 * PI - 1.95, n: 8 })
}
// A comb of hair along the crown: from angle to angle over the bowl, h high. Two tones, tuft by tuft.
function comb(b, { from = 0.62, to = -2.0, h = 0.4, n = 9, w = 0.17, c = [0xb3231b, 0xd8402a], base = BRIGHT, r = [0.5, 0.52], cy = 1.98 }) {
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * (i + 0.5)) / n, step = abs(to - from) / n
    const z = r[1] * sin(a), y = cy + r[0] * cos(a), k = h * (typeof w === 'object' ? 1 : 1) * (0.86 + 0.14 * cos(a * 1.2))
    b.box(0, y + (k / 2) * cos(a), z + (k / 2) * sin(a), w, k, (r[1] + k * 0.55) * step * 1.06, c[i % 2], a)
    b.box(0, y + 0.015 * cos(a), z + 0.015 * sin(a), w + 0.05, 0.07, r[1] * step * 1.12, base, a)
  }
}

const HELMETS = {
  murmillo(b) {
    bowl(b, BRONZE)
    brim(b, BRONZE, BRIGHT)
    visor(b, BRONZE, BRIGHT)
    // The fish: nose over the brow, back fin up, forked tail behind.
    const scale = 0xa9c3cc, fin = 0xd23a24
    b.slab([[0.66, 2.36], [0.52, 2.52], [0.3, 2.65], [0.02, 2.7], [-0.28, 2.62], [-0.55, 2.46], [-0.72, 2.4], [-0.7, 2.24], [-0.5, 2.22], [-0.3, 2.34], [0, 2.42], [0.3, 2.36], [0.5, 2.24], [0.62, 2.27]], 0.17, [scale, 0x7f9ea9], { plane: 'zy' })
    b.slab([[0.36, 2.58], [0.22, 2.86], [0.12, 2.8], [0.02, 3.02], [-0.1, 2.88], [-0.22, 2.96], [-0.3, 2.78], [-0.42, 2.78], [-0.46, 2.5]], 0.075, fin, { plane: 'zy' })
    b.slab([[-0.62, 2.36], [-0.8, 2.52], [-1.02, 2.84], [-1.0, 2.5], [-0.92, 2.3], [-1.06, 2.02], [-0.8, 2.12], [-0.64, 2.26]], 0.085, fin, { plane: 'zy' })
    for (const s of [-1, 1]) {
      b.cyl(s * 0.092, 2.45, 0.44, 0.05, 0.03, GAP, { n: 8, rz: PI / 2 })
      b.slab([[0.26, 2.6], [0.2, 2.62], [0.16, 2.48], [0.2, 2.36], [0.26, 2.36], [0.22, 2.48]], 0.02, 0xe3f0f2, { plane: 'zy', x: s * 0.092 })
      for (const z of [0.02, -0.18]) b.slab([[z + 0.05, 2.6], [z, 2.62], [z - 0.05, 2.5], [z, 2.42], [z + 0.04, 2.44], [z + 0.01, 2.51]], 0.02, 0xe3f0f2, { plane: 'zy', x: s * 0.092 })
    }
  },
  thraex(b) {
    bowl(b, BRONZE)
    brim(b, BRONZE, BRIGHT)
    visor(b, BRONZE, BRIGHT)
    // The crest runs up the back of the bowl and over it, and is a griffin in front: hooked beak, ears, a mane.
    const crest = 0x2f7d4f, mane = 0xf0b63a
    b.slab([[-0.66, 2.0], [-0.72, 2.3], [-0.6, 2.62], [-0.32, 2.84], [0.0, 2.92], [0.14, 2.9], [0.1, 2.62], [0.24, 2.44], [0.1, 2.38], [-0.3, 2.38], [-0.5, 2.18]], 0.13, [crest, 0x215c3a], { plane: 'zy' })
    b.slab([[-0.04, 2.66], [0.0, 2.96], [0.14, 3.1], [0.34, 3.1], [0.46, 3.0], [0.44, 2.8], [0.3, 2.7], [0.34, 2.56], [0.3, 2.4], [0.06, 2.4]], 0.23, [BRIGHT, BRONZE], { plane: 'zy' })
    b.slab([[0.38, 3.08], [0.58, 3.06], [0.7, 2.94], [0.74, 2.76], [0.69, 2.6], [0.63, 2.77], [0.54, 2.82], [0.36, 2.8]], 0.15, [0x9a5a22, 0x7a431a], { plane: 'zy' })
    b.slab([[0.36, 2.8], [0.56, 2.78], [0.5, 2.68], [0.32, 2.7]], 0.12, 0x7a431a, { plane: 'zy' })
    for (let i = 0; i < 7; i++) { const a = 0.25 + i * 0.27; b.slab([[-0.08, 0], [0.08, 0], [-0.03, 0.22]], 0.1, mane, { plane: 'zy', z: -0.05 - 0.66 * sin(a) + 0.02, y: 2.36 + 0.55 * cos(a), rx: -a }) }
    for (const s of [-1, 1]) {
      b.slab([[0, 0], [0.16, 0.03], [-0.1, 0.25], [-0.1, 0.1]], 0.06, mane, { plane: 'zy', x: s * 0.1, y: 3.03, z: 0.04, rz: -s * 0.45 })
      b.cyl(s * 0.12, 2.98, 0.3, 0.05, 0.03, GAP, { n: 7, rz: PI / 2 })
    }
  },
  secutor(b) {
    // A smooth tall egg: two small eyes in a plate across the brow, a thin fin, a collar. Nothing for a net to hold.
    const c = 0x9fb2bd, plate = 0x8499a6, edge = 0xdfeaf0
    b.shell([[0.36, 1.42], [0.49, 1.6], [0.54, 1.8], [0.54, 2.02], [0.49, 2.24], [0.38, 2.43], [0.21, 2.56], [0.02, 2.6]], c, { n: 16, sz: 1.02 })
    b.shell([[0.42, 1.5], [0.57, 1.39], [0.58, 1.35]], edge, { a0: 0.45, a1: 2 * PI - 0.45, n: 14, sz: 1.02 })
    b.shell([[0.545, 2.03], [0.565, 2.0], [0.565, 1.74], [0.53, 1.71]], (i, j) => (j === 1 ? plate : edge), { a0: -1.25, a1: 1.25, n: 10, sz: 1.02 })
    b.slab([[0.5, 2.2], [0.44, 2.46], [0.26, 2.72], [0.02, 2.86], [-0.24, 2.74], [-0.46, 2.46], [-0.57, 2.1], [-0.54, 1.86], [-0.48, 2.1], [-0.36, 2.36], [-0.2, 2.5], [0, 2.56], [0.2, 2.5], [0.36, 2.36]], 0.07, [edge, 0xffffff], { plane: 'zy' })
    b.box(0, 2.0, 0.585, 0.17, 0.2, 0.05, plate, -0.06)
    b.slab([[0.55, 1.92], [0.605, 1.92], [0.6, 1.74], [0.55, 1.58], [0.42, 1.4], [0.36, 1.42], [0.48, 1.6], [0.54, 1.76]], 0.09, edge, { plane: 'zy' })
    for (const s of [-1, 1]) b.disc(new T.Matrix4().makeRotationY(s * 0.38).setPosition(s * 0.57 * sin(0.38), 1.87, 0.58 * cos(0.38)), 0.075, GAP, 0xb4c4ce, 0, 1.16)
  },
  retiarius(b) {
    // No helmet at all: his own face and hair, and a band round the brow.
    b.shell([[0.488, 2.06], [0.5, 1.98]], 0x2c8fb0, { n: 14 })
    for (const s of [-1, 1]) b.slab([[-0.05, 0], [0.05, 0], [0.07, -0.34], [-0.03, -0.3]], 0.03, 0x2c8fb0, { x: s * 0.06, y: 2.02, z: -0.5, rz: s * 0.3, rx: 0.25 })
  },
  hoplomachus(b) {
    bowl(b, BRONZE)
    brim(b, BRONZE, BRIGHT)
    visor(b, BRONZE, BRIGHT)
    // A raised holder, a stiff plume that falls behind, a feather at either side.
    const arc = (rz, ry) => [0.85, 0.5, 0.15, -0.2, -0.55, -0.9, -1.25, -1.6].map((a) => [rz * sin(a), 1.98 + ry * cos(a)])
    b.slab([...arc(0.58, 0.64), ...arc(0.44, 0.42).reverse()], 0.15, [BRIGHT, BRONZE], { plane: 'zy' })
    comb(b, { from: 0.78, to: -1.78, h: 0.5, n: 11, w: 0.2, c: [0x2458b0, 0x3f82dc], r: [0.62, 0.56], cy: 1.98 })
    for (const s of [-1, 1]) b.cyl(s * 0.53, 2.12, 0.04, 0.05, 0.16, BRIGHT, { n: 6, rz: -s * 0.25 }), b.feather(s * 0.55, 2.15, 0.04, 0.82, 0.21, IVORY, { rz: -s * 0.3, ry: s * 0.35, rib: 0xc4a874 })
  },
  provocator(b) {
    // Round and close, as the one from the barracks: a rolled rim, two great barred windows, a point at the chin, flared
    // plates at the cheeks and the neck; no brim, no crest; a long feather laid back at either side.
    const c = 0xb9c6cc, dark = 0x8fa0aa, edge = 0xe8f0f3
    b.shell([[0.55, 2.03], [0.545, 2.14], [0.47, 2.31], [0.3, 2.44], [0.02, 2.49]], c, { n: 14 })
    b.shell([[0.55, 2.1], [0.6, 2.055], [0.55, 2.0]], edge, { n: 14 })
    visor(b, dark, c, { r: 0.168, a: 0.42, bars: 3, trim: 1.08 })
    b.slab([[0.5, 2.04], [0.6, 2.04], [0.58, 1.72], [0.5, 1.72]], 0.1, edge, { plane: 'zy' })
    for (const [a0, a1] of [[PI - 1.05, PI + 1.05], [1.25, 1.85], [-1.85, -1.25]]) b.shell([[0.5, 1.62], [0.66, 1.52], [0.67, 1.48]], (i, j) => (j ? edge : c), { a0, a1, n: a0 > 2 ? 7 : 3 })
    for (const s of [-1, 1]) {
      b.disc(new T.Matrix4().makeRotationY((s * PI) / 2).setPosition(s * 0.565, 2.1, -0.06), 0.07, BRONZE, BRIGHT)
      for (const [h, w, rx, t] of [[1.05, 0.2, -0.62, 0x28406e], [0.8, 0.18, -0.95, 0xf6f0e0]]) b.feather(s * 0.585, 2.1, -0.08, h, w, t, { rx, rz: -s * 0.18, ry: -s * 0.35, rib: 0xd9c79a })
    }
  },
  dimachaerus(b) {
    // Closed like the rest and lighter: a narrow brim, a spike, and a tail of hair that flies out behind.
    const c = 0xb27a38
    bowl(b, c, 0.53, 2.45)
    brim(b, c, BRIGHT, { front: 0.68, side: 0.6, back: 0.68, arch: 0.32 })
    visor(b, c, BRIGHT)
    b.cyl(0, 2.55, -0.04, [0.055, 0.11], 0.26, BRIGHT, { n: 7 })
    const tail = [[-0.02, 2.66, 0.14], [-0.2, 2.8, 0.2], [-0.42, 2.8, 0.24], [-0.64, 2.66, 0.25], [-0.82, 2.42, 0.22], [-0.93, 2.14, 0.13]]
    for (let i = 1; i < tail.length; i++) { const [z, y, w] = tail[i - 1], [z1, y1] = tail[i]; b.box(0, (y + y1) / 2, (z + z1) / 2, w, w * 0.95, Math.hypot(z1 - z, y1 - y) * 1.15, i % 2 ? 0xe8752a : 0xf6a044, -Math.atan2(y1 - y, z1 - z)) }
  },
  samnite(b) {
    // The old kind: an open face, and as much above it as a man can carry.
    bowl(b, 0xd09a45, 0.53, 2.46)
    b.shell([[0.535, 2.1], [0.575, 2.03], [0.54, 1.96]], BRIGHT, { n: 14 })
    cheeks(b, 0xd09a45, BRIGHT)
    b.cyl(0, 2.55, -0.02, [0.07, 0.11], 0.24, BRIGHT, { n: 8 })
    for (const [x, h, z, r] of [[0, 0.98, 0, 0], [-0.13, 0.84, 0, 0.2], [0.13, 0.84, 0, -0.2], [0, 0.8, -0.13, 0]]) b.feather(x, 2.6, z - 0.02, h, 0.24, x || z ? 0xc22a20 : 0xe2452c, { rz: r, rx: z ? -0.3 : -0.06, rib: 0x8a1712 })
    for (const s of [-1, 1]) b.cyl(s * 0.52, 2.12, -0.02, 0.05, 0.16, BRIGHT, { n: 6, rz: -s * 0.2 }), b.feather(s * 0.535, 2.16, -0.02, 0.86, 0.2, IVORY, { rz: -s * 0.2, ry: s * 0.3, rib: 0xc4a874 })
  },
  gaul(b) {
    // Plain iron with a knob: cheek plates and a peak behind, nothing else.
    const c = 0x8c9aa3, edge = 0xc0ced6
    bowl(b, c, 0.53, 2.45)
    b.shell([[0.538, 2.05], [0.56, 2.0], [0.538, 1.95]], edge, { n: 14 })
    cheeks(b, c, edge)
    b.cyl(0, 2.5, 0, [0.05, 0.09], 0.12, edge, { n: 8 })
    b.ball(0, 2.6, 0, 0.085, 0.08, 0.085, BRIGHT, 7, 4)
  },
}
// Where the feathers of his rank stand: behind the crest, fanned, so that they show from the stands and from behind him.
const RANK = { murmillo: [-0.4, 2.36, 0.62, 0.24], thraex: [-0.52, 2.3, 0.66, 0.24], secutor: [-0.46, 2.3, 0.6, 0.16], retiarius: [-0.45, 2.0, 0.72, 0.13], hoplomachus: [-0.42, 2.3, 0.7, 0.25], provocator: [-0.42, 2.26, 0.66, 0.15], dimachaerus: [-0.42, 2.26, 0.7, 0.15], samnite: [-0.42, 2.26, 0.66, 0.15], gaul: [-0.42, 2.26, 0.7, 0.15] }
function rank(b, type, n) {
  const [z, y, h, x] = RANK[type], gold = n > 3, k = min(3, n)
  for (let i = 0; i < k; i++) {
    // One: to the right. Two: either side. Three: the middle one behind.
    const s = k === 1 ? -1 : i === 0 ? -1 : i === 1 ? 1 : 0
    b.feather(s * x, y, z - (s ? 0 : 0.16), h, 0.19, gold ? 0xffc93c : 0xe03a22, { rx: -0.42, rz: -s * 0.34, rib: gold ? 0xb87a16 : 0x8a1712 })
  }
}

// ---- What a limb wears. Each is written in the limb's own frame (art.js): the shoulder, the elbow, the hip and the knee at 0.
// The padded sleeve: rolls of quilted linen, or bands of metal, strapped over the arm.
function sleeveUp(b, [c, d, strap]) {
  b.ball(0, 0, 0, 0.215, 0.2, 0.225, c, 8, 5)
  for (let i = 0; i < 4; i++) b.cyl(0, -0.075 - i * 0.08, 0, [0.165, 0.2 - i * 0.006], 0.1, i % 2 ? c : d, { n: 9 })
  b.cyl(0, -0.035, 0, [0.232, 0.235], 0.04, strap, { n: 9 })
}
function sleeveDown(b, [c, d, strap]) {
  for (let i = 0; i < 3; i++) b.cyl(0, -0.005 - i * 0.078, 0, [0.15, 0.182], 0.1, i % 2 ? d : c, { n: 9 })
  b.cyl(0, -0.2, 0, [0.165, 0.175], 0.04, strap, { n: 9 })
  b.box(-0.0, -0.27, -0.13, 0.2, 0.14, 0.07, c, 0.1)
}
const SHORT = { top: 0.0, foot: -0.26 }, HALF = { top: 0.07, foot: -0.27 }
// One greave below the knee, over a thick roll of padding.
function greave(b, c, edge, { top, foot } = SHORT) {
  b.cyl(0, (top + foot) / 2 - 0.01, -0.005, [0.172, 0.15], top - foot + 0.02, LINEN, { n: 9 })
  b.cyl(0, top + 0.02, 0, 0.188, 0.07, LINEN, { n: 9 })
  b.shell([[0.215, top + 0.05], [0.2, (top + foot) / 2], [0.178, foot]], c, { a0: -1.75, a1: 1.75, n: 8 })
  b.box(0, (top + foot) / 2 + 0.02, 0.2, 0.05, top - foot, 0.05, edge, -0.12)
  for (const y of [top + 0.05, foot]) b.shell([[y === foot ? 0.18 : 0.218, y + 0.022], [y === foot ? 0.195 : 0.235, y], [y === foot ? 0.18 : 0.218, y - 0.022]], edge, { a0: -1.78, a1: 1.78, n: 8 })
}
// The tall pair: up over the knee and on to the thigh, stiff.
function tall(b, c, edge) {
  b.cyl(0, -0.12, -0.005, [0.165, 0.15], 0.28, LINEN, { n: 9 })
  b.shell([[0.235, 0.24], [0.225, 0.1], [0.215, 0.02], [0.2, -0.1], [0.178, -0.27]], c, { a0: -1.35, a1: 1.35, n: 8 })
  b.shell([[0.238, 0.262], [0.258, 0.24], [0.238, 0.215]], edge, { a0: -1.38, a1: 1.38, n: 8 })
  b.shell([[0.18, -0.245], [0.197, -0.265], [0.18, -0.29]], edge, { a0: -1.38, a1: 1.38, n: 8 })
  b.disc(new T.Matrix4().makeTranslation(0, 0.06, 0.212), 0.075, c, edge)
  b.box(0, -0.12, 0.2, 0.045, 0.24, 0.045, edge, -0.12)
}
const quilt = (b) => { for (let i = 0; i < 4; i++) b.cyl(0, -0.04 - i * 0.078, 0, [0.155, 0.182], 0.09, i % 2 ? FOLD : LINEN, { n: 9 }) }
const wraps = (b) => { for (let i = 0; i < 2; i++) b.cyl(0, -0.15 - i * 0.075, 0, [0.137, 0.15], 0.08, i ? FOLD : LINEN, { n: 8 }) }
function trousers(b, thigh, [c, d] = [0x5e9a46, 0xe0b24a]) {
  // Checked wool: panels of two colours round the leg, a band across.
  const rows = thigh ? [[0.19, 0.0], [0.195, -0.1], [0.192, -0.2], [0.178, -0.33]] : [[0.175, 0.05], [0.178, -0.05], [0.172, -0.14], [0.14, -0.21]]
  b.shell(rows, (i, j) => ((i + j) % 2 ? c : d), { n: 8 })
  if (!thigh) b.cyl(0, -0.215, 0, 0.15, 0.035, HIDE, { n: 8 })
}
// Belt, cloth and what lies on the chest: in his body's frame.
function loins(b, cloth, belt = BRONZE) {
  const dark = new T.Color(cloth).multiplyScalar(0.7).getHex()
  b.shell([[0.405, 0.86], [0.44, 0.7], [0.475, 0.53]], (i) => (i % 2 ? cloth : dark), { n: 14 })
  b.slab([[-0.21, 0.92], [0.21, 0.92], [0.15, 0.6], [0, 0.33], [-0.15, 0.6]], 0.05, [cloth, dark], { z: 0.565, rx: -0.1 })
  b.slab([[-0.24, 0.92], [0.24, 0.92], [0.17, 0.56], [0, 0.4], [-0.17, 0.56]], 0.05, [cloth, dark], { z: -0.565, rx: 0.1 })
  b.cyl(0, 0.95, 0, [0.418, 0.428], 0.215, HIDE, { n: 14 })
  for (const y of [1.045, 0.855]) b.cyl(0, y, 0, 0.436, 0.035, belt, { n: 14 })
  for (let i = -2; i <= 2; i++) { const a = i * 0.42; b.box(0.435 * sin(a), 0.95, 0.435 * cos(a), i ? 0.115 : 0.19, i ? 0.13 : 0.18, 0.05, i ? belt : BRIGHT, 0, a) }
}
const chest = {
  // A plate over the heart, hung on straps: square below, a half moon cut out for the neck.
  provocator(b) {
    const o = [[-0.33, 1.47], [-0.2, 1.34], [0, 1.29], [0.2, 1.34], [0.33, 1.47], [0.31, 1.07], [-0.31, 1.07]]
    b.slab(o, 0.07, [BRIGHT, BRONZE], { z: 0.47, bend: (p) => (p.z -= p.x * p.x * 0.75), y: 0.05 })
    b.slab([[-0.21, 1.27], [0, 1.2], [0.21, 1.27], [0.21, 1.13], [-0.21, 1.13]], 0.03, 0xb9772d, { z: 0.515, bend: (p) => (p.z -= p.x * p.x * 0.75), y: 0.05 })
    b.ball(0, 1.24, 0.54, 0.075, 0.075, 0.03, BRIGHT, 8, 4)
    for (const s of [-1, 1]) b.box(s * 0.25, 1.45, 0.02, 0.09, 0.06, 0.8, HIDE), b.box(s * 0.23, 1.25, -0.4, 0.08, 0.44, 0.06, HIDE, -0.12)
    b.cyl(0, 1.16, 0, [0.4, 0.4], 0.06, HIDE, { n: 12, open: true })
  },
  retiarius(b) {
    // His dagger, through the belt at the right.
    b.box(-0.31, 0.83, 0.42, 0.1, 0.34, 0.06, 0x5d2621, 0, -0.62, 0.2)
    b.box(-0.325, 1.02, 0.42, 0.2, 0.05, 0.08, BRIGHT, 0, -0.62, 0.2)
    b.box(-0.345, 1.12, 0.42, 0.065, 0.18, 0.065, 0x3a5a66, 0, -0.62, 0.2)
    b.ball(-0.365, 1.22, 0.42, 0.055, 0.055, 0.055, BRIGHT, 6, 4)
    // The strap that carries the shoulder plate.
    b.box(0.0, 1.27, 0.425, 0.075, 0.66, 0.06, HIDE, 0.12, 0, -0.86)
    b.box(0.0, 1.27, -0.425, 0.075, 0.66, 0.06, HIDE, -0.12, 0, -0.86)
    // The plate itself: a curved wing of bronze from the arm to above his jaw, flaring out.
    const c = 0xd6a044
    const at = (u, t) => { const a = u * 1.02, r = 0.25 + 0.03 * t; return [0.47 + r * cos(a) + t * t * 0.13, 1.16 + 0.95 * t - 0.1 * abs(u) ** 2.4 * (t > 0.5 ? 1 : -0.6), r * 1.16 * sin(a)] }
    const U = 8, V = 4
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) b.quad(at(-1 + (2 * i) / U, j / V), at(-1 + (2 * i + 2) / U, j / V), at(-1 + (2 * i + 2) / U, (j + 1) / V), at(-1 + (2 * i) / U, (j + 1) / V), c)
    const out = ([x, y, z], d) => [x + d, y, z]
    const lip = (list) => { for (let i = 1; i < list.length; i++) { const [p, q] = [list[i - 1], list[i]], n = [q[2] - p[2], q[1] - p[1]], l = Math.hypot(...n) || 1, w = 0.03, d = [(-n[1] / l) * w, (n[0] / l) * w]; const e = (o, k, x) => [o[0] + x, o[1] + k * d[1], o[2] + k * d[0]]; b.quad(e(p, 1, 0.03), e(q, 1, 0.03), e(q, -1, 0.03), e(p, -1, 0.03), BRIGHT); b.quad(e(p, 1, 0.03), e(q, 1, 0.03), e(q, 1, -0.03), e(p, 1, -0.03), BRIGHT) } }
    const round = []
    for (let i = 0; i <= U; i++) round.push(at(-1 + (2 * i) / U, 1))
    for (let j = V - 1; j >= 0; j--) round.push(at(1, j / V))
    for (let i = U - 1; i >= 0; i--) round.push(at(-1 + (2 * i) / U, 0))
    for (let j = 1; j <= V; j++) round.push(at(-1, j / V))
    lip(round)
    // On it, as on one from the barracks at Pompeii, a trident.
    const [x] = at(0, 0.6)
    b.box(x + 0.015, 1.6, 0, 0.03, 0.46, 0.035, 0x7c4a1c, 0, 0, -0.17)
    b.box(x + 0.04, 1.72, 0, 0.03, 0.035, 0.24, 0x7c4a1c, 0, 0, -0.2)
    for (const z of [-0.1, 0, 0.1]) b.box(x + 0.055, 1.79, z, 0.03, 0.15, 0.035, 0x7c4a1c, 0, 0, -0.2)
  },
  gaul(b) {
    // A twisted neck ring, open in front.
    b.ring(0, 1.535, 0.03, 0.27, 0.05, BRIGHT, { n: 12, rx: PI / 2 })
    for (const s of [-1, 1]) b.ball(s * 0.09, 1.52, 0.3, 0.07, 0.07, 0.07, BRIGHT, 6, 4)
  },
  dimachaerus(b) {
    for (const s of [-1, 1]) b.box(0, 1.26, 0.425, 0.085, 0.62, 0.06, HIDE, 0.12, 0, s * 0.72), b.box(0, 1.26, -0.425, 0.085, 0.62, 0.06, HIDE, -0.12, 0, s * 0.72)
    b.cyl(0, 1.26, 0.46, 0.1, 0.05, BRIGHT, { n: 10, rx: PI / 2 })
  },
}

// ---- Weapons: along +z from the fist, like every weapon of the game.
function hilt(b, c = 0x5d2621, x = 0) {
  b.box(x, 0, 0, 0.1, 0.115, 0.38, c)
  b.ball(x, 0, -0.25, 0.1, 0.1, 0.1, BRIGHT, 7, 4)
  b.box(x, 0, 0.2, 0.32, 0.12, 0.08, BRIGHT)
}
// Two bevelled faces from a list of [z, half width, sideways].
function blade(b, list, t = 0.05) {
  for (let i = 1; i < list.length; i++) {
    const [a, w, s = 0] = list[i - 1], [c, q, o = 0] = list[i]
    for (const f of [-1, 1]) {
      b.quad([s, f * t, a], [s - w, 0, a], [o - q, 0, c], [o, q ? f * t : 0, c], STEEL)
      b.quad([s, f * t, a], [s + w, 0, a], [o + q, 0, c], [o, q ? f * t : 0, c], EDGE)
    }
  }
}
const sword = (b) => (hilt(b), blade(b, [[0.22, 0.105], [0.55, 0.09], [0.86, 0.105], [1.16, 0]]))
const WEAPONS = {
  murmillo: sword, secutor: sword, samnite: sword,
  provocator: (b) => (hilt(b, 0x2f3b52), blade(b, [[0.22, 0.095], [0.9, 0.095], [1.16, 0]])),
  gaul: (b) => (hilt(b, 0x3b4a2a), b.box(0, 0, 0.2, 0.36, 0.13, 0.08, IRON), blade(b, [[0.22, 0.095], [1.3, 0.09], [1.58, 0.06], [1.68, 0]])),
  // The sica: straight out of the hand, then bent round the edge of a shield.
  thraex(b) {
    const c = bench()
    hilt(c, 0x2a4a34)
    blade(c, [[0.22, 0.085, 0], [0.5, 0.09, 0], [0.7, 0.1, 0.05], [0.86, 0.105, 0.17], [0.98, 0.1, 0.34], [1.03, 0, 0.6]])
    const roll = new T.Matrix4().makeRotationZ(0.75)
    for (let i = 0; i < c.pos.length; i += 3) v.fromArray(c.pos, i).applyMatrix4(roll), b.pos.push(v.x, v.y, v.z)
    b.col.push(...c.col)
  },
  retiarius(b) {
    b.cyl(0, 0, 0.3, 0.05, 2.5, 0x8a5a34, { n: 6, rx: PI / 2 })
    b.cyl(0, 0, -0.93, [0.03, 0.07], 0.14, STEEL, { n: 6, rx: -PI / 2 })
    for (const z of [-0.18, 0.18, 1.3]) b.cyl(0, 0, z, 0.068, 0.07, BRIGHT, { n: 6, rx: PI / 2 })
    b.box(0, 0, 1.56, 0.56, 0.1, 0.1, 0xc3d4de)
    for (const x of [-0.26, 0, 0.26]) {
      const f = x ? 0 : 0.1
      b.box(x, 0, 1.8 + f, 0.075, 0.075, 0.5, 0xc3d4de)
      b.slab([[-0.1, 0], [0, 0.26], [0.1, 0], [0.035, 0.05], [-0.035, 0.05]], 0.06, EDGE, { x, z: 2.0 + f, rx: PI / 2 })
    }
  },
  hoplomachus(b) {
    b.cyl(0, 0, 0.45, 0.047, 2.6, 0x8a5a34, { n: 6, rx: PI / 2 })
    b.cyl(0, 0, -0.92, [0.02, 0.075], 0.2, BRIGHT, { n: 6, rx: -PI / 2 })
    for (const z of [-0.2, 0.2]) b.cyl(0, 0, z, 0.062, 0.06, HIDE, { n: 6, rx: PI / 2 })
    b.cyl(0, 0, 1.72, [0.07, 0.095], 0.2, BRIGHT, { n: 8, rx: PI / 2 })
    blade(b, [[1.78, 0.05], [1.95, 0.165], [2.1, 0.14], [2.42, 0]], 0.06)
  },
  dimachaerus: (b) => (hilt(b, 0x7a2f16), blade(b, [[0.22, 0.08, 0], [0.6, 0.085, 0.0], [0.9, 0.095, 0.05], [1.12, 0.07, 0.14], [1.27, 0, 0.27]])),
}

// ---- Shields: the grip along z at the fist, the face towards +x (animation.js turns it to the front).
// Bowed boards. hw(v): half its width at v, from -1 (foot) to 1 (top); paint(u, v): the colour there.
const FACE = 0.34
function boards(b, { h, hw, k = 0.8, rows = 8, cols = 8, paint, rim = BRIGHT, spread = (t) => t }) {
  const x = (z) => FACE - k * z * z
  const V = (j) => spread(-1 + (2 * j) / rows), at = (i, j, d = 0) => { const w = hw(V(j)), z = w * (-1 + (2 * i) / cols); return [x(z) + d, h * V(j), z] }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    b.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), paint((i + 0.5) / cols * 2 - 1, (V(j) + V(j + 1)) / 2, i, j))
    b.quad(at(i, j, -0.055), at(i + 1, j, -0.055), at(i + 1, j + 1, -0.055), at(i, j + 1, -0.055), i % 2 ? 0x7f4f2c : 0x6d4124)
  }
  const round = []
  for (let i = 0; i <= cols; i++) round.push(at(i, 0))
  for (let j = 1; j <= rows; j++) round.push(at(cols, j))
  for (let i = cols - 1; i >= 0; i--) round.push(at(i, rows))
  for (let j = rows - 1; j >= 0; j--) round.push(at(0, j))
  const inner = (p, d) => { const y = p[1] - sign(p[1]) * min(0.055, abs(p[1])), z = p[2] - sign(p[2]) * min(0.055, abs(p[2])); return [x(z) + d, y, z] }
  for (let i = 1; i < round.length; i++) {
    const p = round[i - 1], q = round[i], out = (o, d) => [o[0] + d, o[1], o[2]]
    b.quad(out(p, 0.03), out(q, 0.03), inner(q, 0.03), inner(p, 0.03), rim)
    b.quad(out(p, 0.03), out(q, 0.03), out(q, -0.075), out(p, -0.075), rim)
  }
  for (const s of [-1, 1]) b.box(0.13, 0, 0.17 * s, 0.3, 0.075, 0.055, 0x5b3920)
  b.box(0, 0, 0, 0.075, 0.078, 0.4, 0x5b3920)
  return x
}
// A flat device laid on bowed boards.
const device = (b, x, outline, c) => b.slab(outline, 0.03, c, { plane: 'zy', bend: (p) => (p.x += x(p.z) + 0.018) })
const mirror = (o, s) => o.map(([z, y]) => [z * s, y])
const oval = (w) => (t) => max(0.03, w * sqrt(max(0, 1 - t * t)))
const even = (t) => sin((t * PI) / 2)
const SHIELDS = {
  murmillo(b) {
    const x = boards(b, { h: 0.7, hw: () => 0.49, paint: (u, t, i) => (i % 2 ? 0xc42d1f : 0xb0241a) })
    // The rib from top to foot, the boss, and thunderbolts in the four corners.
    b.box(FACE + 0.025, 0, 0, 0.05, 1.32, 0.06, BRIGHT)
    b.ball(FACE + 0.03, 0, 0, 0.13, 0.2, 0.17, BRIGHT, 10, 6)
    for (const s of [-1, 1]) for (const t of [-1, 1]) device(b, x, [[0.1, 0.24], [0.27, 0.34], [0.23, 0.4], [0.4, 0.58], [0.2, 0.46], [0.24, 0.4], [0.08, 0.3]].map(([z, y]) => [z * s, y * t]), 0xffd36a)
  },
  secutor(b) {
    // The same great board, in night blue, with a white ring about the boss.
    const x = boards(b, { h: 0.7, hw: (t) => 0.49 - 0.1 * max(0, abs(t) - 0.72) / 0.28, paint: (u, t, i) => (i % 2 ? 0x3a5288 : 0x324878), rim: 0xd5e0e6 })
    const ring = (r0, r1, c) => { for (let i = 0; i < 16; i++) { const [a, d] = [(i * PI) / 8, ((i + 1) * PI) / 8], p = (r, t) => { const z = r * sin(t); return [x(z) + 0.022, r * 1.25 * cos(t), z] }; b.quad(p(r0, a), p(r1, a), p(r1, d), p(r0, d), c) } }
    ring(0.27, 0.35, 0xe8edf0)
    b.ball(FACE + 0.03, 0, 0, 0.14, 0.17, 0.17, 0xd5e0e6, 10, 6)
    for (const t of [-1, 1]) device(b, x, [[-0.05, 0.47 * t], [0.05, 0.47 * t], [0.11, 0.62 * t], [-0.11, 0.62 * t]], 0xe8edf0)
  },
  thraex(b) {
    // Small, nearly square, deeply bowed.
    const x = boards(b, { h: 0.37, hw: () => 0.36, k: 1.5, rows: 4, paint: (u, t, i, j) => ((i + j) % 2 ? 0x2f7d4f : 0x37905b) })
    b.slab([0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => { const a = (i * PI) / 4; return [[0.23 * sin(a), 0.23 * cos(a)], [0.1 * sin(a + PI / 8), 0.1 * cos(a + PI / 8)]] }), 0.03, 0xfff1d2, { plane: 'zy', bend: (p) => (p.x += x(p.z) + 0.02) })
    b.ball(FACE + 0.03, 0, 0, 0.09, 0.09, 0.09, BRIGHT, 8, 5)
  },
  hoplomachus(b) {
    // A small round one of beaten bronze, all dish and rings; the dagger waits behind it in the same hand.
    const rows = [[0.02, 0.17], [0.13, 0.15], [0.19, 0.1], [0.36, 0.05], [0.4, 0.09], [0.46, 0.06], [0.47, 0.0]], c = [BRIGHT, BRIGHT, BRONZE, 0xe2a84c, BRIGHT, BRIGHT], n = 18
    const p = (i, j, d = 0) => { const a = (i * 2 * PI) / n; return [FACE - 0.06 + rows[j][1] + d, rows[j][0] * cos(a), rows[j][0] * sin(a)] }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) b.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), j === 3 && i % 3 === 0 ? 0x1f4f9e : c[j])
    for (let i = 0; i < n; i++) { const a = (i * 2 * PI) / n, d = a + (2 * PI) / n, q = (t, r) => [FACE - 0.06, r * cos(t), r * sin(t)]; b.quad(q(a, 0), q(a, 0.46), q(d, 0.46), q(d, 0), 0x8a5626) }
    for (const s of [-1, 1]) b.box(0.13, 0, 0.17 * s, 0.3, 0.075, 0.055, 0x5b3920)
    b.box(0, 0, 0, 0.075, 0.078, 0.4, 0x5b3920)
    const d = bench()
    hilt(d, 0x24407a)
    blade(d, [[0.22, 0.08], [0.45, 0.095], [0.82, 0]])
    const m = new T.Matrix4().makeRotationX(-1.05).setPosition(0.05, 0.02, 0.05)
    for (let i = 0; i < d.pos.length; i += 3) v.fromArray(d.pos, i).applyMatrix4(m), b.pos.push(v.x, v.y, v.z)
    b.col.push(...d.col)
  },
  provocator(b) {
    // Square-cornered and flatter, a hand shorter than the murmillo's: white, with a black eagle's wings.
    const x = boards(b, { h: 0.58, hw: () => 0.42, k: 0.45, rows: 6, paint: (u, t, i, j) => (abs(t) > 0.66 ? 0x28406e : i % 2 ? 0xf1e4c6 : 0xe6d6b2) })
    for (const s of [-1, 1]) device(b, x, mirror([[0.06, 0.0], [0.12, 0.2], [0.34, 0.33], [0.3, 0.2], [0.35, 0.16], [0.28, 0.08], [0.31, 0.02], [0.2, -0.04], [0.14, -0.16]], s), 0x3a2a26)
    b.ball(FACE + 0.03, 0, 0, 0.12, 0.14, 0.14, BRIGHT, 10, 6)
  },
  samnite(b) {
    // Broad and level at the top, its corners rounded, narrow at the foot (Livy 9.40): gold and crimson.
    const x = boards(b, { h: 0.78, rows: 10, hw: (t) => (t > 0.8 ? 0.56 - 0.15 * ((t - 0.8) / 0.2) ** 2 : 0.25 + 0.31 * ((t + 1) / 1.8)), paint: (u, t, i, j) => (abs(u) < 0.26 ? 0xf0c04a : 0xb0283a) })
    b.box(FACE + 0.025, -0.02, 0, 0.05, 1.4, 0.06, 0xfff1d2)
    b.ball(FACE + 0.03, 0, 0, 0.13, 0.2, 0.16, BRIGHT, 10, 6)
    for (const s of [-1, 1]) device(b, x, mirror([[0.2, 0.42], [0.28, 0.34], [0.36, 0.42], [0.36, 0.22], [0.28, 0.12], [0.2, 0.22]], s), 0xf0c04a)
  },
  gaul(b) {
    // The long flat oval of the north, with a wooden spindle down its middle.
    boards(b, { h: 0.88, hw: oval(0.4), k: 0.06, rows: 12, cols: 6, spread: even, rim: 0x8a5a34, paint: (u, t, i, j) => ((t > 0) === (u > 0) ? 0x5e9a46 : 0xe0b24a) })
    b.slab([[0, 0.72], [0.05, 0.3], [0.1, 0], [0.05, -0.3], [0, -0.72], [-0.05, -0.3], [-0.1, 0], [-0.05, 0.3]], 0.09, 0x8a5a34, { plane: 'zy', x: FACE + 0.03 })
    b.box(FACE + 0.06, 0, 0, 0.07, 0.17, 0.44, IRON)
    b.ball(FACE + 0.08, 0, 0, 0.09, 0.14, 0.12, 0xb9c6cc, 9, 5)
  },
}

// ---- The nine. sleeve: [light, dark, strap]; legs: right, left.
const quilted = (strap) => [LINEN, 0xd9c08d, strap], scaled = [0xb7c6ce, 0x8296a1, BRONZE], bands = [0xd9a04a, 0xad742c, HIDE]
export const TYPES = {
  murmillo: { name: 'Murmillo', cloth: 0xa82a1f, right: quilted(0xa82a1f), shin: [wraps, (b) => greave(b, BRONZE, BRIGHT)], held: 'gladius' },
  thraex: { name: 'Thracian', cloth: 0x2f7d4f, right: quilted(0x2f7d4f), thigh: [quilt, quilt], shin: [(b) => tall(b, BRONZE, BRIGHT), (b) => tall(b, BRONZE, BRIGHT)], held: 'gladius' },
  secutor: { name: 'Secutor', cloth: 0x3f5a94, right: scaled, shin: [wraps, (b) => greave(b, 0x9fb2bd, EDGE)], held: 'gladius' },
  retiarius: { name: 'Retiarius', cloth: 0x2478a0, left: quilted(0x2478a0), shin: [wraps, wraps], held: 'gladius', bareHead: true },
  hoplomachus: { name: 'Hoplomachus', cloth: 0x24519c, right: quilted(0x24519c), thigh: [quilt, quilt], shin: [(b) => tall(b, 0xd6a044, IVORY), (b) => tall(b, 0xd6a044, IVORY)], held: 'hasta' },
  provocator: { name: 'Provocator', cloth: 0xe8dcc0, right: scaled, shin: [wraps, (b) => greave(b, 0xb9c6cc, BRIGHT, HALF)], held: 'gladius' },
  dimachaerus: { name: 'Dimachaerus', cloth: 0xc65a1e, right: bands, left: bands, shin: [(b) => greave(b, 0xa8783c, BRIGHT), (b) => greave(b, 0xa8783c, BRIGHT)], held: 'gladius', two: true },
  samnite: { name: 'Samnite', cloth: 0xb0283a, right: quilted(0xc79a3a), shin: [wraps, (b) => greave(b, 0xd09a45, BRIGHT, HALF)], held: 'gladius', belt: BRIGHT },
  gaul: { name: 'Gaul', cloth: 0x5e9a46, thigh: [(b) => trousers(b, true), (b) => trousers(b, true)], shin: [(b) => trousers(b, false), (b) => trousers(b, false)], held: 'gladius', belt: IRON },
}
// The names the rules already use (bout.js).
export const ALIAS = { thracian: 'thraex', net: 'retiarius' }
export const typeOf = (k) => (TYPES[k] ? k : ALIAS[k])
// For person() and view.lend(): the man under the kit, bare-chested, his hair out of the way of a helmet.
export const baseKit = (type) => ({ armour: 'bare', ...(TYPES[typeOf(type)].bareHead ? {} : { head: 'bare' }) })

// ---- Putting it on.
const stock = new Map() // made once, for every man who wears it
const piece = (key, make) => {
  if (!stock.has(key)) {
    const b = face(bench())
    make(b)
    stock.set(key, b.done())
  }
  return stock.get(key)
}
const arms = new Map() // weapons and shields: one geometry each, shared
const arm = (key, make, wood) => {
  const k = key + (wood ? '+wood' : '')
  if (!arms.has(k)) {
    const { pos, col } = piece(key, make), c = col.slice()
    if (wood) for (let i = 0; i < c.length; i += 3) { const l = 0.45 + 0.9 * (c[i] + c[i + 1] + c[i + 2]) / 3; tone.set(0xa0683a); c[i] = min(1, tone.r * l), c[i + 1] = min(1, tone.g * l), c[i + 2] = min(1, tone.b * l) }
    arms.set(k, mesh({ pos, col: c }))
  }
  return arms.get(k)
}
// The limb's own shape and what it wears, as one.
function melt(was, list, down = 0) {
  const P = was.attributes.position, C = was.attributes.color, I = was.index
  const own = I ? I.count : P.count, n = own + list.reduce((t, q) => t + q.pos.length / 3, 0)
  const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3)
  for (let i = 0; i < own; i++) {
    const k = I ? I.getX(i) : i
    pos[i * 3] = P.getX(k), pos[i * 3 + 1] = P.getY(k), pos[i * 3 + 2] = P.getZ(k)
    col[i * 3] = Math.round(C.getX(k) * 255), col[i * 3 + 1] = Math.round(C.getY(k) * 255), col[i * 3 + 2] = Math.round(C.getZ(k) * 255)
  }
  let o = own
  for (const q of list) {
    for (let i = 0; i < q.pos.length; i += 3) {
      const j = o * 3 + i
      pos[j] = q.pos[i], pos[j + 1] = q.pos[i + 1] - down, pos[j + 2] = q.pos[i + 2]
      col[j] = Math.round(q.col[i] * 255), col[j + 1] = Math.round(q.col[i + 1] * 255), col[j + 2] = Math.round(q.col[i + 2] * 255)
    }
    o += q.pos.length / 3
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('color', new T.BufferAttribute(col, 3, true))
  g.computeVertexNormals()
  return g
}
const skin = (o) => (o.isMesh ? o : o.children.find((c) => c.isMesh && !c.name))
export function dressAs(rig, type, { helmet = true, shield = true, feathers = 0, cloth, wood = false } = {}) {
  type = typeOf(type)
  const K = TYPES[type]
  if (!K) return rig
  undress(rig)
  const kept = [], hidden = [], added = []
  const wear = (o, list, down) => {
    const m = o && skin(o)
    if (!m || !list.length) return
    kept.push([m, m.geometry])
    const g = melt(m.geometry, list, down)
    m.geometry.dispose() // (off the graphics card until he wants it back)
    m.geometry = g
  }
  const hide = (o) => o && o.visible && (hidden.push(o), (o.visible = false))
  const hero = rig.main
  cloth ??= hero ? 0x37767b : K.cloth
  // Head.
  const top = []
  if (helmet || K.bareHead) top.push(piece('head ' + type, HELMETS[type])), feathers > 0 && top.push(piece('rank ' + type + min(4, feathers), (b) => rank(b, type, min(4, feathers))))
  wear(rig.head, top, NECK)
  // Body.
  const torso = [piece('loins ' + cloth + (K.belt || ''), (b) => loins(b, cloth, K.belt))]
  if (chest[type]) torso.push(piece('chest ' + type, chest[type]))
  wear(rig.body.children.find((m) => m.isMesh && m !== rig.head && m !== rig.mantle && !m.name && !rig.limbs.includes(m)), torso)
  hide(rig.mantle)
  hide(rig.body.getObjectByName('scabbard'))
  // Arms: 0 is the right, 2 the left. Legs: 1 and 3.
  for (const [i, s, key] of [[0, K.right, 'right'], [2, K.left, 'left']]) if (s) wear(rig.limbs[i], [piece('up ' + type + key, (b) => sleeveUp(b, s))]), wear(rig.joints[i], [piece('down ' + type + key, (b) => sleeveDown(b, s))])
  for (const [i, n] of [[1, 0], [3, 1]]) {
    if (K.thigh) wear(rig.limbs[i], [piece('thigh ' + type + n, K.thigh[n])])
    wear(rig.joints[i], [piece('shin ' + type + n, K.shin[n])])
  }
  // What he holds.
  const mat = skin(rig.limbs[0]).material, was = { weapon: rig.weapon, buckler: rig.buckler, held: rig.held, second: rig.second }
  const hold = (joint, geometry, y, name) => {
    const m = new T.Mesh(geometry, mat)
    m.name = name
    m.position.y = y
    m.frustumCulled = skin(rig.limbs[0]).frustumCulled
    joint.add(m)
    added.push(m)
    return m
  }
  hide(rig.weapon)
  hide(rig.buckler)
  rig.weapon = hold(rig.joints[0], arm('weapon ' + type, WEAPONS[type], wood), -0.298, 'weapon')
  rig.weapon.rotation.set(0.14, -0.22, 0)
  rig.held = K.held
  rig.buckler = shield && SHIELDS[type] ? hold(rig.joints[2], arm('shield ' + type, SHIELDS[type], wood), -0.25, 'buckler') : undefined
  if (rig.buckler) rig.buckler.rotation.y = -1.21
  rig.second = K.two ? hold(rig.joints[2], arm('weapon ' + type, WEAPONS[type], wood), -0.298, 'second') : undefined
  if (rig.second) rig.second.scale.x = -1
  rig.dress = { type, kept, hidden, added, was }
  return rig
}
export function undress(rig) {
  const d = rig.dress
  if (!d) return rig
  for (const [m, g] of d.kept) m.geometry.dispose(), (m.geometry = g)
  for (const m of d.added) m.removeFromParent() // (their shapes are shared and stay)
  for (const m of d.hidden) m.visible = true
  Object.assign(rig, d.was)
  rig.dress = null
  return rig
}
// For the end of it all: nothing of the types left on the graphics card.
export const packAway = () => { for (const g of arms.values()) g.dispose(); arms.clear(); stock.clear() }

// ---- Known, likely and ours (FACTS.md has the sources). The look is the first century's, when the helmets of Pompeii begin.
// Looked at in photographs: Naples (murmillo, secutor and provocator helmets), the Louvre (a Thracian's). Nothing was measured.
//   All: bare chest and feet, cloth, broad belt, padded sword arm: likely. Colours, buckles and devices on the shields: ours.
//   Brim arched over the brow and swept down at the sides, the face behind a pierced grille with a ridge: those bronzes.
//   Murmillo: a fish on the helmet is Festus's word; its shape, size and colour are ours (the bronzes carry a tall box crest).
//   Thracian: griffin crest, tall greaves over quilting, small squarish shield, a blade not straight. Its size is ours.
//   Secutor: smooth egg, thin fin, two small eyes in a brow plate, flared collar: the Naples helmet.
//   Net man: bare head, left arm padded, tall shoulder plate (some survive from the barracks, one with a trident on it).
//     The headband is ours.
//   Hoplomachus: spear, small round shield, dagger in the shield hand: pictures. Blue plume: ours.
//   Provocator: rimmed round helmet, two big barred windows: Naples. Breastplate, half-long greave, two feathers: likely.
//   Samnite: plumes, one greave, shield broad and level above and narrow below: Livy 9.40. Open face, the rest: ours.
//   Gaul: the name only. Every piece is ours, after Gaulish arms (long sword, long flat shield, neck ring, checked trousers).
//   Dimachaerus: the name (two knives) only. Every piece is ours.
