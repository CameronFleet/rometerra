// Temple of Portunus, Forum Boarium.
import { builder, finish, C, dim, atticBase, ionic, lionHead, oxSkull, garland, brazier, hanging, gable, lowGate } from './kit.js'
import { portunus as god } from './figures.js'
const pi = Math.PI
const stucco = [1.17, 1.14, 0.87], wall = [1.1, 1.01, 0.72], stone = [1.05, 0.88, 0.56], field = 0xd8382a, sky = 0x2b86a0, relief = [1.14, 1.14, 0.86]
const X = 4.775, Z0 = -11.64, Z1 = 6.71, bay = 3.0583, base = 2.5, H = 8.23, top = base + H // column axes and levels
const slope = 0.272

export function build(T) {
  const b = builder(T, 11)
  // ---- paving inside the plot
  b.quad([-6.9, 0, 13.9], [6.9, 0, 13.9], [6.9, 0, -13.9], [-6.9, 0, -13.9], 0xa9794f)
  for (let i = 0; i < 7; i++) for (let j = 0; j < 12; j++) {
    const w = 13.8 / 7, d = 27.8 / 12, x = -6.9 + w * (i + 0.5), z = -13.9 + d * (j + 0.5)
    if (Math.abs(x) < 4.2 && z < 11.2 && z > -11) continue
    b.box(x, -0.02, z, w - 0.07, 0.08, d - 0.07, b.jit(0xe6c390, 0.06), (z > 12 ? 'f' : '') + (x > 6 ? 'r' : x < -6 ? 'l' : '') + 't')
  }
  // ---- podium
  const foot = [[0.3, 0, 0.8], [0.3, 0.24], [0.2, 0.32], [0.1, 0.46, 0.9], [0, 0.52, 0.75]], cap = [[0, 2.06, 0.7], [0.1, 2.12, 0.8], [0.25, 2.27], [0.25, 2.44], [0.21, 2.5]]
  const E = 5.635, front = 7.57, end = 12.5, back = -12.5, inner = 4.62
  for (const p of [foot, cap]) {
    b.frame(p, -E, E, back, end, stone, 1.6, 'blr')
    b.frame(p, -E, -inner, front, end, stone, 1.6, 'fr')
    b.frame(p, inner, E, front, end, stone, 1.6, 'fl')
  }
  const die = [0.52, 1.03, 1.55, 2.06], dress = { color: stone, vary: 0.06, joint: 0.06, sunk: 0.045 }
  b.courses((u, v, h) => [E + h, v, end - u], 0, end - back, die, 1.79, dress)
  b.courses((u, v, h) => [-E - h, v, back + u], 0, end - back, die, 1.79, dress)
  b.courses((u, v, h) => [-u, v, back - h], -E, E, die, 1.61, dress)
  for (const s of [-1, 1]) {
    b.courses((u, v, h) => [s * 5.1275 + u, v, end + h], -0.5075, 0.5075, die, 9, dress)
    b.box(s * 4.86, 0, 10, 0.48, 2.2, 5, stone, s > 0 ? 'l' : 'r')
  }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 12.71 - i * 1.28, x = s * 5.128, w = 0.72; b.quad([x - w, 2.5, z], [x + w, 2.5, z], [x + w, 2.5, z - 1.28], [x - w, 2.5, z - 1.28], stone) }
  // floor slabs
  const nx = 6, nz = 12
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const lx = 11.69 / nx, lz = 20.3 / nz, x0 = -5.845 + lx * i, z0 = -12.71 + lz * j
    b.quad([x0, 2.5, z0 + lz], [x0 + lx, 2.5, z0 + lz], [x0 + lx, 2.5, z0], [x0, 2.5, z0], b.jit(0xf6dfb6, 0.05))
  }
  // thirteen risers between the cheeks
  const rise = base / 13, tread = 0.36
  for (let i = 0; i < 13; i++) {
    const z = front + 0.02 + tread * (12 - i), y = rise * i, n = 4
    for (let k = 0; k < n; k++) {
      const a = -inner + (2 * inner * k) / n, c = a + (2 * inner) / n, tone = b.jit(i % 2 ? 0xf3dcb4 : 0xeed3a6, 0.035)
      b.quad([a, y, z], [c, y, z], [c, y + rise, z], [a, y + rise, z], tone, 0.72, 0.72, 0.95, 0.95)
      b.quad([a, y + rise, z], [c, y + rise, z], [c, y + rise, z - tread - 0.02], [a, y + rise, z - tread - 0.02], tone)
    }
  }
  // ---- columns
  const r0 = 0.475, r1 = 0.405, bh = 0.5, ch = r1 * 1.26
  const column = (x, z, ry, kind) => b.at(x, base, z, () => {
    const wallSide = kind === 'wall', a0 = wallSide ? -pi / 2 : kind === 'corner' ? -pi * 0.55 : 0, a1 = wallSide ? pi / 2 : kind === 'corner' ? pi * 1.05 : 2 * pi
    atticBase(b, r0, bh, stucco, { n: kind === 'wall' ? 8 : 14, a0, a1 })
    b.at(0, bh, 0, () => b.shaft(r0, r1, H - bh - ch, 18, stucco, { a0, a1, rings: 1 }))
    b.at(0, H - ch, 0, () => ionic(b, r1, stucco, C.gold, kind === 'post' ? 'corner' : kind))
  }, ry)
  for (const x of [-X / 3, X / 3]) column(x, Z1, 0, 'free')
  column(X, Z1, 0, 'post'); column(-X, Z1, -pi / 2, 'post')
  for (const s of [-1, 1]) {
    column(s * X, Z1 - bay, (s * pi) / 2, 'free')
    column(s * X, Z1 - 2 * bay, (s * pi) / 2, 'free')
    for (let i = 3; i < 6; i++) column(s * X, Z1 - i * bay, (s * pi) / 2, 'wall')
  }
  column(X, Z0, pi / 2, 'corner'); column(-X, Z0, pi, 'corner')
  for (const x of [-X / 3, X / 3]) column(x, Z0, pi, 'wall')
  // ---- cella: stucco drawn as fine masonry over a tall plinth
  const zc = Z1 - 2 * bay, rows = [base + 0.5]
  for (let i = 1; i <= 12; i++) rows.push(base + 0.5 + (i * 7.73) / 12)
  const plaster = { color: wall, vary: 0.03, joint: 0.045, sunk: 0.035, jointShade: 0.78 }
  const door = [-1.3, 1.3, base, rows[8]]
  const maps = [[(u, v, h) => [X + h, v, zc - u], 0, zc - Z0], [(u, v, h) => [-X - h, v, Z0 + u], 0, zc - Z0], [(u, v, h) => [-u, v, Z0 - h], -X, X], [(u, v, h) => [u, v, zc + h], -X, X]]
  maps.forEach(([map, a, c], i) => {
    b.courses(map, a, c, rows, i < 2 ? bay / 2 : X / 3, { ...plaster, holes: i === 3 ? [door] : [] })
    const n = 8
    for (let k = 0; k < n; k++) {
      let p = a + ((c - a) * k) / n, q = a + ((c - a) * (k + 1)) / n
      if (i === 3) { const w = (X - 1.7) / 4; p = k < 4 ? -X + w * k : 1.7 + w * (k - 4); q = p + w }
      const L = [[0.16, base], [0.16, base + 0.36], [0.05, base + 0.44], [0, base + 0.5]]
      for (let j = 0; j < 3; j++) b.quad(map(p, L[j][1], L[j][0]), map(q, L[j][1], L[j][0]), map(q, L[j + 1][1], L[j + 1][0]), map(p, L[j + 1][1], L[j + 1][0]), stone, j ? 1 : 0.8, j ? 1 : 0.8, 1, 1)
    }
  })
  // room inside, seen through the door
  const zi = zc - 0.65, hot = 0x9c2b22
  for (let k = 0; k < 5; k++) {
    const y0 = base + k * 1.65, y1 = y0 + 1.65, c = k ? hot : C.wine
    b.quad([-4.2, y0, -7.5], [4.2, y0, -7.5], [4.2, y1, -7.5], [-4.2, y1, -7.5], c)
    for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const p = [s * 4.2, zi - q * 2.5, zi - (q + 1) * 2.5]; b.both(() => b.quad([p[0], y0, p[1]], [p[0], y0, p[2]], [p[0], y1, p[2]], [p[0], y1, p[1]], c)) }
  }
  b.quad([-4.2, 10.7, -7.5], [4.2, 10.7, -7.5], [4.2, 10.7, zc], [-4.2, 10.7, zc], C.wood)
  b.box(0, base, -4.4, 1.9, 0.25, 1.9, stone); b.box(0, base + 0.25, -4.4, 1.5, 0.7, 1.5, C.wine); b.box(0, base + 0.95, -4.4, 1.7, 0.16, 1.7, C.gold)
  b.at(0, base + 1.11, -4.4, () => god(b, 0xe9a24a, 0xfff1ce, C.red), 0, 3)
  // ---- door: moulded frame, bracketed cornice, bronze grille, leaves standing open
  const dt = rows[8], dw = 1.3
  for (const s of [-1, 1]) {
    b.box(s * (dw + 0.19), base, zc + 0.06, 0.46, dt - base + 0.1, 0.34, stucco)
    b.box(s * (dw + 0.02), base, zc - 0.25, 0.2, dt - base, 0.8, stucco, 'flr')
    b.box(s * (dw + 0.3), base, zc + 0.12, 0.12, dt - base + 0.3, 0.34, C.gold, 'flr')
    b.box(s * (dw + 0.56), dt - 0.35, zc + 0.16, 0.24, 0.95, 0.4, stucco)
    b.box(s * (dw + 0.56), dt - 0.6, zc + 0.08, 0.2, 0.3, 0.22, stucco, 'flrd')
    b.at(s * (dw - 0.06), base, zc - 0.55, () => {
      const w = 1.2, h = 4.55, d = 0.11
      b.box((-s * w) / 2, 0.03, 0, w, h, d, C.wood, 'fblrt')
      for (const f of [-1, 1]) {
        for (const [y, q] of [[0.35, 1.1], [1.75, 1.1], [3.15, 1.15]]) b.box((-s * w) / 2, y, f * 0.065, w * 0.7, q, 0.04, 0xa5552f, 'fblrt')
        for (const y of [0.12, 1.5, 2.9, 4.38]) for (const x of [0.12, 0.6, 1.08]) b.box(-s * x, y, f * 0.075, 0.12, 0.12, 0.08, C.gold)
        b.box(-s * 1.05, 2.0, f * 0.1, 0.12, 0.42, 0.1, C.gold)
      }
    }, s * 1.12)
  }
  b.box(0, dt, zc + 0.06, 2 * dw + 0.84, 0.42, 0.34, stucco)
  b.box(0, dt, zc - 0.36, 2 * dw + 0.4, 0.2, 0.72, stucco, 'd')
  b.box(0, dt + 0.42, zc + 0.08, 2 * dw + 1.0, 0.24, 0.3, field)
  b.frame([[0, dt + 0.62, 0.7], [0.12, dt + 0.7], [0.34, dt + 0.78], [0.34, dt + 0.92], [0.42, dt + 1.02], [0, dt + 1.1]], -dw - 0.56, dw + 0.56, zc, zc + 0.24, stucco, 9, 'flr')
  b.box(0, base + 4.6, zc - 0.3, 2 * dw, 0.18, 0.3, C.bronze, 'fbtd')
  for (let i = 0; i < 9; i++) b.box(-dw + 0.16 + (i * (2 * dw - 0.32)) / 8, base + 4.78, zc - 0.3, 0.07, dt - base - 4.78, 0.07, C.bronze, 'fblr')
  b.box(0, base + 5.2, zc - 0.3, 2 * dw, 0.07, 0.09, C.bronze, 'fbtd')
  b.box(0, base, zc - 0.1, 2 * dw + 0.5, 0.1, 0.9, stone)
  b.at(0, base + 0.1, zc + 0.02, () => lowGate(b, 2 * dw))
  // ---- entablature
  const y = (v) => top + v
  b.frame([[-0.4, y(0.66), 0.8], [-0.4, y(0)], [0.4, y(0)], [0.4, y(0.2)], [0.435, y(0.2)], [0.435, y(0.42)], [0.47, y(0.42)], [0.47, y(0.62)], [0.56, y(0.69), 0.9], [0.56, y(0.75)], [0.43, y(0.75), 0.7]], -X, X, Z0, Z1,
    [stucco, stucco, stucco, dim(stucco, 0.7), stucco, dim(stucco, 0.7), stucco, C.gold, stucco, stucco], bay)
  b.frame([[0.43, y(0.75), 0.8], [0.43, y(1.44), 0.85]], -X, X, Z0, Z1, field, bay / 4)
  b.frame([[0.43, y(1.44), 0.7], [0.53, y(1.52)], [0.53, y(1.72), 0.62]], -X, X, Z0, Z1, [stucco, dim(sky, 1)], bay / 2)
  const corona = [[0.53, y(1.72), 0.62], [0.9, y(1.72), 0.8], [0.9, y(1.95)], [0.96, y(1.98)]]
  b.frame(corona, -X, X, Z0, Z1, stucco, bay / 2)
  b.frame([[0.96, y(1.98)], [0.36, y(2.02)]], -X, X, Z0, Z1, stucco, bay / 2, 'fb')
  const gutter = [[0.96, y(1.98), 0.85], [1.02, y(2.1)], [1.14, y(2.2)], [1.14, y(2.27)], [0.98, y(2.27)], [0.98, y(2.05), 0.7]]
  b.frame(gutter, -X, X, Z0, Z1, stucco, bay / 2, 'lr')
  // relief and dentils go on each face in a frame of its own
  const faces = [[0, Z1, 0, 2 * X, 6], [0, Z0, pi, 2 * X, 6], [X, (Z0 + Z1) / 2, pi / 2, Z1 - Z0, 12], [-X, (Z0 + Z1) / 2, -pi / 2, Z1 - Z0, 12]]
  const leafy = [relief, [1.05, 0.86, 0.5]]
  for (const [cx, cz, ry, len, n] of faces) b.at(cx, 0, cz, () => {
    const w = len / n
    for (let i = 0; i <= n; i++) b.at(-len / 2 + i * w, y(1.15), 0.43, () => oxSkull(b, 0.42, relief))
    for (let i = 0; i < n; i++) b.at(-len / 2 + (i + 0.5) * w, y(1.3), 0.44, () => {
      garland(b, w * 0.72, 0.32, 0.12, leafy, 5)
      b.at(0, 0.0, 0, () => b.relief([[0.12, 0], [0.04, 0.11], [-0.1, 0.07], [-0.1, -0.07], [0.04, -0.11]], 0.09, C.gold, 0.55))
    })
    const m = Math.round((len + 1.1) / 0.46), p = (len + 1.1) / m
    for (let i = 0; i < m; i++) b.box(-len / 2 - 0.55 + (i + 0.5) * p, y(1.54), 0.62, p * 0.58, 0.17, 0.2, stucco, 'flrd')
    if (n === 12) for (let i = 0; i <= n; i += 2) b.at(-len / 2 + i * w, y(2.13), 1.06, () => lionHead(b, 0.22, C.gold))
  }, ry)
  b.box(0, top, zc - 0.3, 2 * X, 0.7, 0.62, wall, 'fd')
  // porch ceiling: painted coffers
  const cy = y(0.62), cx0 = -X + 0.4, cz0 = zc, cz1 = Z1 - 0.4
  b.quad([cx0, cy, cz0], [-cx0, cy, cz0], [-cx0, cy, cz1], [cx0, cy, cz1], C.wood)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    const w = (2 * X - 0.8) / 6, d = (cz1 - cz0) / 4, x = cx0 + (i + 0.5) * w, z = cz0 + (j + 0.5) * d
    b.box(x, cy - 0.05, z, w - 0.25, 0.05, d - 0.25, C.gold, 'd'); b.box(x, cy - 0.07, z, w - 0.42, 0.05, d - 0.42, sky, 'd'); b.box(x, cy - 0.1, z, 0.34, 0.05, 0.34, C.gold, 'fblrd', pi / 4)
  }
  // ---- pediments and roof
  const cols = 30, za = Z0 - 0.98, zb = Z1 + 0.98
  gable(b, {
    X, Z0, Z1, slope, cols, rows: 6, ridge: 16, shades: C.tiles, ledge: y(2), field: sky, fieldOut: 0.36, fieldTop: y(1.5), roofY: y(2.12), eave: { y: y(1.97), inset: 0.98 },
    rake: [[0.36, y(1.5), 0.6], [0.5, y(1.56), 0.85], [0.5, y(1.72), 0.6], [0.9, y(1.72), 0.8], [0.9, y(1.95)], ...gutter],
    colors: [stucco, sky, stucco, stucco, stucco, C.gold, stucco, stucco, stucco, stucco],
    dentil: { out: 0.5, y: y(1.56), pitch: 0.4, size: 0.22, h: 0.17, color: stucco },
  })
  const lineY = (o, v, x) => y(v) + slope * (X + o - Math.abs(x))
  for (const f of [1, -1]) b.at(0, 0, f > 0 ? Z1 : Z0, () => {
    b.at(0, lineY(1.1, 2.24, 0) - 0.04, 0.92, () => { b.box(0, 0, 0, 0.9, 0.16, 0.42, stucco); b.at(0, 0.16, 0, () => b.palmette(1.5, 1.3, 0.16, C.gold, 7, true, C.red)) })
    for (const s of [-1, 1]) b.at(s * (X + 0.82), y(2.2), 0.84, () => { b.box(0, 0, 0, 0.56, 0.2, 0.56, stucco); b.at(0, 0.2, 0, () => b.palmette(0.95, 0.9, 0.13, C.gold, 5, true, C.red), (s * pi) / 4) })
  }, f > 0 ? 0 : pi)
  for (const s of [-1, 1]) for (let i = 1; i < cols; i += 2) b.at(s * (X + 1.05), y(2.25), zb + ((za - zb) * (i + 0.5)) / cols, () => b.antefix(0.46, 0.5, 0.1, 0xf39a5c), (s * pi) / 2)
  // ---- fires and lamps
  for (const s of [-1, 1]) b.at(s * 5.1275, base, 11.85, () => brazier(b, 0.95))
  b.at(0, cy, 3.7, () => hanging(b, 2.1, 1.25))
  b.at(0, 10.7, -1.6, () => hanging(b, 3.3, 1.2))
  const lamps = [[-5.13, 4.3, 11.85, 5], [5.13, 4.3, 11.85, 5], [0, 8.9, 3.9, 3.6], [0, 7.2, -1.6, 7]]
  return finish(T, b, { cell: 0.32, lamps, halos: [[-5.13, 4.0, 11.85], [5.13, 4.0, 11.85], [0, 9.3, 3.7], [0, 7.4, -1.6]], haloSize: 3.2 })
}
export const notes = [
  { kind: 'known', text: 'Ionic, on a 2.5 m podium: four free columns in front, one behind each corner, and half-columns set into the cella walls. They stand 8.23 m tall, with corner scrolls turned out at 45 degrees.' },
  { kind: 'known', text: 'White stucco covered everything, so the brown tuff seen today was hidden. Lion-head water spouts, small dentil blocks and a front stair between side walls are known too.' },
  { kind: 'likely', text: 'Built about 80–70 BC, so still fairly new in 49 BC. The frieze of garlands and ox skulls was probably there by then, though one account dates it a century later.' },
  { kind: 'likely', text: 'A low gable of terracotta pan and cover tiles, a plain pediment, and one tall door with no side windows.' },
  { kind: 'guessed', text: 'The red, blue and gold. The original colours are uncertain; the red and blue are borrowed from an older Roman temple at Largo Argentina.' },
  { kind: 'guessed', text: 'The number of steps, thirteen. The palm-leaf roof ornaments, bronze fire bowls, lamps, and the statue of Portunus with his key are invented too.' },
]
