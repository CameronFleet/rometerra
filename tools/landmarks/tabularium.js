// The Tabularium's front towards the Forum.
import { builder, finish, C, dim, corinthian, brazier, hanging, gable, lowGate } from './kit.js'
const pi = Math.PI
const gabine = 0xc7ab84, peperino = 0xbdb09c, travertine = [1.06, 0.95, 0.66], stucco = [1.16, 1.12, 0.84], red = 0xdc3c2c, gilt = [1.25, 0.68, 0.1], sky = 0x2b86a0
const W = 36.8, F = 7, B = -7 // half width, front and back wall planes
const wall = (b, s, a, c, d, e, ...k) => (s < 0 ? b.quad(a, c, d, e, ...k) : b.quad(e, d, c, a, ...k)) // upright face looking towards the middle
const row = 0.59, foot = 19 * row, G = foot + 0.45 // gallery floor
const pitch = 6.45, half = 1.785, spring = 5.715, colH = 8.5
const doorX = -2 * pitch

export function build(T) {
  const b = builder(T, 23)
  const front = (u, v, h) => [u, v, F + h], right = (u, v, h) => [W + h, v, F - u], left = (u, v, h) => [-W - h, v, B + u], back = (u, v, h) => [-u, v, B - h]
  // ---- pavement
  b.box(0, -2, 0, 2 * W + 0.8, 2.02, F - B + 0.8, 0xa58a66, 'blr') // footing, where the ground falls away behind
  b.quad([-38.6, 0, 10.9], [38.6, 0, 10.9], [38.6, 0, 7.1], [-38.6, 0, 7.1], 0x9c7350)
  for (let j = 0; j < 2; j++) for (let x = -38.6 - j; x < 38.5; x += 1.93) {
    const p = Math.max(-38.6, x), q = Math.min(38.6, x + 1.85)
    b.box((p + q) / 2, -0.02, 9.95 - j * 1.9, q - p, 0.09, 1.82, b.jit(0xe3c08e, 0.06), j ? 't' : 'ft')
  }
  // ---- the great lower wall
  const rows = Array.from({ length: 20 }, (_, i) => i * row)
  const wx = [-1, 0, 1, 2, 3, 4].map((i) => i * pitch), wy0 = rows[12], wy1 = rows[15]
  const holes = [...wx.map((x) => [x - 0.48, x + 0.48, wy0, wy1]), [doorX - 1.8, doorX + 1.8, 0, rows[9]]]
  const rough = { color: gabine, vary: 0.11, joint: 0.055, sunk: 0.05, rough: 0.035, jointShade: 0.55 }
  b.courses(front, -W, W, rows, (i) => (i % 2 ? 0.8 : 1.6), { ...rough, holes })
  for (const m of [right, left]) b.courses(m, 0, F - B, rows, 2.35, rough)
  b.courses(back, -W, W, rows.filter((_, i) => i % 2 === 0).concat(foot), 1.65, { ...rough, plain: true })
  // plain buttresses against the hill
  for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 9.9; b.box(x, 0, B - 0.4, 2, foot - 0.4, 0.8, b.jit(gabine, 0.08), 'blr'); b.quad([x + 1, foot - 0.4, B - 0.8], [x - 1, foot - 0.4, B - 0.8], [x - 1, foot, B], [x + 1, foot, B], travertine); b.box(x, G, B - 0.2, 1.4, colH, 0.4, b.jit(gabine, 0.06), 'blr') }
  // projecting footing, broken at the doorway
  const toe = [[0.42, 0, 0.8], [0.42, 0.55], [0.3, 0.62], [0.22, 1.12], [0, 1.2, 0.8]]
  b.both(() => { b.frame(toe, -W, doorX - 1.85, B, F, 0xb99c76, 2.4, 'fl'); b.frame(toe, doorX + 1.85, W, B, F, 0xb99c76, 2.4, 'fr') })
  // six narrow windows
  for (const x of wx) {
    const y0 = wy0, y1 = wy1, d = 0.7
    b.box(x, y1, F - 0.1, 1.5, 0.3, 0.34, travertine, 'flrtd'); b.box(x, y0 - 0.2, F - 0.1, 1.4, 0.2, 0.36, travertine, 'flrt')
    for (const s of [-1, 1]) wall(b, s, [x + s * 0.48, y0, F], [x + s * 0.48, y0, F - d], [x + s * 0.48, y1, F - d], [x + s * 0.48, y1, F], dim(gabine, 0.7))
    b.quad([x - 0.48, y0, F], [x + 0.48, y0, F], [x + 0.48, y0, F - d], [x - 0.48, y0, F - d], gabine)
    b.quad([x - 0.48, y1, F - d], [x + 0.48, y1, F - d], [x + 0.48, y1, F], [x - 0.48, y1, F], dim(gabine, 0.55))
    b.lit(2.4, () => b.quad([x - 0.48, y0, F - d], [x + 0.48, y0, F - d], [x + 0.48, y1, F - d], [x - 0.48, y1, F - d], [0.11, 0.055, 0.03]))
    for (const k of [-0.16, 0.16]) b.box(x + k, y0, F - 0.28, 0.06, y1 - y0, 0.06, C.dark, 'flr')
    for (const k of [0.33, 0.66]) b.box(x, y0 + (y1 - y0) * k, F - 0.28, 0.96, 0.06, 0.06, C.dark, 'ftd')
  }
  // ---- arched doorway with the long stair behind it
  b.at(doorX, 0, F, () => {
    // 66 steps climb from here to the gallery floor, 11.66 m up. The first 24 can be seen: they go on up into the dark,
    // above the head of the arch, so no end wall shows.
    const R = 1.3, S = 3.4, H = rows[9], z0 = -6.62, rise = G / 66, tread = 0.26, shown = 24
    const fall = (z) => Math.max(0.03, Math.min(1, 1 - (-z - 0.9) / 4.6)) ** 1.5
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) b.block((u, v, h) => [u, v, 0.1 + h], [[s * 1.55 - 0.25, i * S / 5], [s * 1.55 + 0.25, i * S / 5], [s * 1.55 + 0.25, (i + 1) * S / 5], [s * 1.55 - 0.25, (i + 1) * S / 5]], b.jit(travertine, 0.05))
      b.box(s * 1.8, 0, 0, 0.02, H, 0.2, travertine, 'flr')
      b.box(s * 1.56, S - 0.24, 0.05, 0.66, 0.26, 0.4, travertine, 'flrtd')
      for (let k = 0; k < 6; k++) { const p = k ? (z0 * k) / 6 : 0.1, q = (z0 * (k + 1)) / 6, c = 0xb79a74; if (s < 0) b.quad([-R, 0, p], [-R, 0, q], [-R, S, q], [-R, S, p], c, fall(p), fall(q), fall(q), fall(p)); else b.quad([R, S, p], [R, S, q], [R, 0, q], [R, 0, p], c, fall(p), fall(q), fall(q), fall(p)) }
    }
    const n = 9
    for (let i = 0; i < n; i++) {
      const a = (i * pi) / n, c = ((i + 1) * pi) / n, A = (q, r) => [Math.cos(q) * r, S + Math.sin(q) * r]
      b.block((u, v, h) => [u, v, 0.14 + h], [A(a, R), A(a, 1.8), A(c, 1.8), A(c, R)], b.jit(travertine, 0.05), 0.04, 0.04, i === 4 ? 0.1 : 0)
      for (let k = 0; k < 4; k++) { const p = k ? (z0 * k) / 4 : 0.12, q = (z0 * (k + 1)) / 4; b.quad([...A(a, R), p], [...A(c, R), p], [...A(c, R), q], [...A(a, R), q], 0xb79a74, fall(p), fall(p), fall(q), fall(q)) }
      const x0 = Math.cos(c) * 1.8, x1 = Math.cos(a) * 1.8
      b.quad([x0, S + Math.sin(c) * 1.78, 0.1], [x1, S + Math.sin(a) * 1.78, 0.1], [x1, H, 0.1], [x0, H, 0.1], travertine)
    }
    for (let i = 0; i < shown; i++) { const z = -0.32 - i * tread; b.box(0, i * rise, z - tread / 2, 2 * R, rise, tread + 0.02, dim(b.jit(0xe0c79c, 0.05), fall(z)), 'ft') }
    b.quad([-R, 0, z0], [R, 0, z0], [R, 5, z0], [-R, 5, z0], [0.008, 0.005, 0.004])
    b.at(0, 0.02, -0.12, () => lowGate(b, 2 * R))
    b.box(0, 0, 0.35, 4.3, 0.2, 1.3, travertine, 'flrt')
    for (const s of [-1, 1]) b.at(s * 3.1, 0.07, 1.35, () => brazier(b, 1.05))
  })
  // ---- inscription above the door
  const iw = 8.6, ih = 1.9, iy = rows[10] + 0.12
  b.frame([[0, iy - 0.18, 0.6], [0.2, iy - 0.1], [0.2, iy], [0.1, iy]], doorX - iw / 2 - 0.1, doorX + iw / 2 + 0.1, F - 1, F, travertine, 3, 'flr')
  b.box(doorX, iy + ih, F, iw + 0.4, 0.16, 0.44, travertine, 'flrtd')
  for (const s of [-1, 1]) b.box(doorX + s * (iw / 2 + 0.1), iy, F, 0.2, ih, 0.4, travertine, 'flr')
  // ---- string course at gallery level
  b.frame([[-0.05, foot, 0.6], [0.16, foot + 0.08, 0.85], [0.3, foot + 0.2], [0.3, foot + 0.38], [0.24, G], [-1, G]], -W, W, B, F, travertine, 2.2)
  // ---- the gallery: eleven arches between engaged Doric half-columns
  const rh = colH / 14, ring = half + 0.62, xs = Array.from({ length: 11 }, (_, i) => (i - 5) * pitch)
  const stone = { ...rough, vary: 0.09 }
  const edge = (y) => (y <= spring ? half : y >= spring + ring - 0.02 ? 0.92 : Math.sqrt(ring * ring - (y - spring) ** 2) - 0.06)
  b.at(0, G, F, () => {
    const face = (u, v, h) => [u, v, h]
    for (const x of xs) {
      for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
        const y0 = i * rh, y1 = y0 + rh, a0 = y0 < spring ? half : edge(y0), a1 = y0 < spring ? half : edge(y1), e = pitch / 2
        const p = s > 0 ? [[x + a0, y0], [x + e, y0], [x + e, y1], [x + a1, y1]] : [[x - e, y0], [x - a0, y0], [x - a1, y1], [x - e, y1]]
        b.block(face, p, b.jit(gabine, 0.09), 0.05, 0.045, b.rand() * 0.03, 0.58)
        if (y0 < spring - 0.1) wall(b, s, [x + s * half, y0, 0], [x + s * half, y0, -1.5], [x + s * half, Math.min(y1, spring), -1.5], [x + s * half, Math.min(y1, spring), 0], b.jit(gabine, 0.08))
      }
      b.quad([x - 1.6, spring + half + 0.03, -0.02], [x + 1.6, spring + half + 0.03, -0.02], [x + 1.6, colH, -0.02], [x - 1.6, colH, -0.02], b.jit(gabine, 0.08))
      const n = 11
      for (let i = 0; i < n; i++) {
        const a = (i * pi) / n, c = ((i + 1) * pi) / n, key = i === 5, A = (q, r) => [x + Math.cos(q) * r, spring + Math.sin(q) * r]
        b.block((u, v, h) => [u, v, h + 0.02], [A(a, half), A(a, ring + (key ? 0.16 : 0)), A(c, ring + (key ? 0.16 : 0)), A(c, half)], b.jit(key ? travertine : 0xd9bf97, 0.07), 0.045, 0.03, key ? 0.16 : 0.08, 0.6)
        b.quad([...A(a, half), 0.02], [...A(c, half), 0.02], [...A(c, half), -1.5], [...A(a, half), -1.5], b.jit(gabine, 0.06))
      }
      for (const s of [-1, 1]) {
        b.box(x + s * (half + 0.45), spring - 0.36, -0.62, 1.1, 0.14, 1.6, travertine, 'flrd'); b.box(x + s * (half + 0.42), spring - 0.22, -0.6, 1.16, 0.2, 1.72, travertine, 'flrtd')
      }
      // bronze railing
      b.box(x, 0.95, -0.5, 2 * half, 0.09, 0.09, C.bronze, 'fbtd'); b.box(x, 0.12, -0.5, 2 * half, 0.06, 0.06, C.bronze, 'ft')
      for (let k = 0; k < 9; k++) b.box(x + (k - 4) * 0.4, 0.12, -0.5, 0.05, 0.85, 0.05, C.bronze, 'flr')
    }
    // end piers
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) {
      const a = 5.5 * pitch, p = s > 0 ? [a, W] : [-W, -a]
      b.block(face, [[p[0], i * rh], [p[1], i * rh], [p[1], (i + 1) * rh], [p[0], (i + 1) * rh]], b.jit(gabine, 0.09), 0.05, 0.045, 0, 0.58)
    }
    // half-columns
    for (let i = 0; i < 12; i++) b.at((i - 5.5) * pitch, 0, 0.04, () => {
      const r = 0.6, q = 0.5, cap = colH - 0.62
      b.box(0, 0, 0.2, 1.6, 0.22, 1.1, travertine, 'flrt')
      b.lathe([[0.74, 0.22, 0.8], [0.77, 0.34], [0.7, 0.46], [0.62, 0.5, 0.8]], 10, travertine, -pi / 2, pi / 2)
      b.shaft(r, q, cap - 0.5, 20, peperino, { a0: -pi / 2, a1: pi / 2, rings: 2, deep: 0.11, sharp: true, y: 0.5 })
      b.lathe([[0.5, cap, 0.7], [0.55, cap + 0.06], [0.52, cap + 0.1, 0.7], [0.56, cap + 0.18, 0.8], [0.74, cap + 0.36]], 10, travertine, -pi / 2, pi / 2)
      b.box(0, cap + 0.36, 0.16, 1.62, 0.26, 1.3, travertine, 'flrtd')
    })
  })
  for (const m of [right, left]) b.courses((u, v, h) => m(u, v + G, h), 0, F - B, Array.from({ length: 15 }, (_, i) => i * rh), 2.35, stone)
  b.courses((u, v, h) => back(u, v + G, h), -W, W, Array.from({ length: 8 }, (_, i) => (i * colH) / 7), 3.2, { ...stone, plain: true })
  // corridor behind the arches, 5 m deep and 10 m high
  const c0 = F - 1.5, c1 = c0 - 5, cg = G + 10
  b.courses((u, v, h) => [u, v + G, c1 + h], -35.5, 35.5, Array.from({ length: 9 }, (_, i) => i * 1.25), 2.15, { color: 0xd0b48b, vary: 0.07, plain: true })
  for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) {
    const w = 71 / 22, x = -35.5 + i * w, d = 6.5 / 3, z = F - j * d
    b.quad([x, G + 0.01, z], [x + w, G + 0.01, z], [x + w, G + 0.01, z - d], [x, G + 0.01, z - d], b.jit(0xe0c79c, 0.05))
    if (j === 1) b.quad([x, cg, c1], [x + w, cg, c1], [x + w, cg, c0], [x, cg, c0], 0x9a7a55)
  }
  for (const s of [-1, 1]) wall(b, s, [s * 35.5, G, c0], [s * 35.5, G, c1], [s * 35.5, cg, c1], [s * 35.5, cg, c0], 0xc3a67d)
  b.quad([-W, G + colH, c0], [W, G + colH, c0], [W, cg, c0], [-W, cg, c0], gabine)
  for (const i of [1, 5, 9]) { // doors at the back of the corridor
    const x = xs[i]
    b.box(x, G, c1 + 0.05, 2.5, 4.5, 0.2, travertine, 'flrt'); b.box(x, G, c1 + 0.1, 1.8, 4.1, 0.16, C.wood, 'f')
    for (const s of [-1, 1]) for (const v of [0.3, 1.6, 2.9]) b.box(x + s * 0.44, G + v, c1 + 0.18, 0.62, 1.05, 0.06, 0xa5552f, 'flrt')
  }
  const lamps = [], halos = []
  for (const x of xs) { b.at(x, cg, F - 3.4, () => hanging(b, 4.1, 1.5)); lamps.push([x, cg - 4.6, F - 3.2, 6]); halos.push([x, cg - 3.9, F - 3.1]) }
  // ---- Doric entablature
  const E = G + colH, y = (v) => E + v
  b.frame([[-0.2, y(0), 0.6], [0.5, y(0), 0.75], [0.5, y(0.62)], [0.6, y(0.64), 0.9], [0.6, y(0.76)], [0.44, y(0.76), 0.75], [0.44, y(1.72), 0.8], [0.6, y(1.74), 0.7], [0.62, y(1.86)], [1.1, y(1.88), 0.7], [1.1, y(2.12)], [1.2, y(2.2)], [1.24, y(2.36)], [0.4, y(2.4)], [0.4, y(2.75)], [-1.2, y(2.78)]], -W, W, B, F,
    [travertine, travertine, dim(travertine, 0.95), travertine, travertine, dim(gabine, 1.02), travertine, travertine, dim(travertine, 0.8), travertine, travertine, travertine, travertine, 0xd9bf97, 0xe0c79c], 3.225)
  const trig = [[-0.33, 0], [-0.27, 0.09], [-0.15, 0.09], [-0.1, 0.01], [-0.05, 0.09], [0.05, 0.09], [0.1, 0.01], [0.15, 0.09], [0.27, 0.09], [0.33, 0]]
  const triglyph = () => {
    for (let k = 0; k < 9; k++) b.quad([trig[k][0], y(0.76), trig[k][1]], [trig[k + 1][0], y(0.76), trig[k + 1][1]], [trig[k + 1][0], y(1.6), trig[k + 1][1]], [trig[k][0], y(1.6), trig[k][1]], peperino, k % 3 === 1 ? 1 : 0.72, k % 3 === 1 ? 1 : 0.72)
    b.box(0, y(1.6), 0.02, 0.7, 0.13, 0.18, travertine, 'flrd')
    b.box(0, y(0.55), 0.09, 0.66, 0.09, 0.12, travertine, 'flrd')
    for (const g of [-0.26, -0.09, 0.09, 0.26]) b.box(g, y(0.45), 0.1, 0.1, 0.1, 0.09, travertine, 'flr')
    b.box(0, y(1.8), 0.4, 0.66, 0.08, 0.4, travertine, 'flr')
  }
  for (let i = -22; i <= 22; i++) b.at((i * pitch) / 4, 0, F + 0.44, triglyph)
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.at(s * (W + 0.44), 0, F - 0.55 - i * 1.6125, triglyph, (s * pi) / 2)
  // ---- upper storey: a lighter, set-back portico
  const U = y(2.78), uh = 5.05, zf = 4.95, zw = 0.9, zr = -6.1, hx = 35.475, step = pitch / 2, up = U + uh
  b.frame([[0.75, U, 0.8], [0.75, U + 0.16], [0.5, U + 0.16], [0.5, U + 0.32], [-1, U + 0.32]], -hx, hx, zr, zf, stucco, 3.2)
  for (let i = 0; i < 23; i++) b.at(-hx + i * step, U + 0.32, zf, () => {
    const r = 0.33, q = 0.28, h = uh - 0.32, cap = 0.66
    b.box(0, 0, 0, 0.96, 0.12, 0.96, stucco)
    b.lathe([[0.46, 0.12, 0.8], [0.48, 0.2], [0.38, 0.27, 0.6], [0.42, 0.34], [0.35, 0.38, 0.8]], 8, stucco)
    b.shaft(r, q, h - 0.38 - cap, 12, stucco, { sharp: true, rings: 1, deep: 0.13, y: 0.38 })
    b.at(0, h - cap, 0, () => corinthian(b, q, cap, stucco, C.gold, { rich: false }))
  })
  // painted wall behind the columns
  const band = [[0, 0.3, C.wine], [0.3, 1.35, C.wine], [1.35, 1.5, C.gold], [1.5, 4.1, red], [4.1, 4.25, C.gold], [4.25, 5.6, 0xf3d6a0]]
  for (let i = 0; i < 22; i++) for (const [v0, v1, c] of band) { const x = -hx + i * step; b.quad([x, U + 0.3 + v0, zw], [x + step, U + 0.3 + v0, zw], [x + step, U + 0.3 + v1, zw], [x, U + 0.3 + v1, zw], c, v0 ? 1 : 0.7, v0 ? 1 : 0.7) }
  for (let i = 0; i < 22; i++) {
    const x = -hx + (i + 0.5) * step
    if ([2, 7, 14, 19].includes(i)) {
      b.box(x, U + 0.3, zw + 0.02, 2.0, 3.75, 0.24, stucco, 'flrt'); b.box(x, U + 0.3, zw + 0.06, 1.46, 3.4, 0.22, C.wood, 'f'); b.box(x, U + 4.05, zw + 0.1, 2.4, 0.2, 0.5, stucco, 'flrtd')
      for (const s of [-1, 1]) for (const v of [0.8, 1.9, 3.0]) b.box(x + s * 0.36, U + 0.3 + v - 0.4, zw + 0.18, 0.5, 0.85, 0.06, 0xa5552f, 'flrt')
    } else b.at(x, U + 3.15, zw + 0.03, () => { const g = (r) => Array.from({ length: 10 }, (_, k) => [Math.cos((k * pi) / 5) * r, Math.sin((k * pi) / 5) * r]); b.relief(g(0.74), 0.12, gilt, 0.8, 0.7); b.at(0, 0, 0.1, () => b.relief(g(0.3).filter((_, k) => k % 2), 0.14, gilt, 0.5, 0.7)) })
  }
  // end walls and rear wall of the upper storey
  const ends = Array.from({ length: 9 }, (_, i) => U + 0.32 + (i * (uh - 0.32)) / 8), plaster = { color: [1.0, 0.95, 0.67], vary: 0.03, joint: 0.045, sunk: 0.03, jointShade: 0.78 }
  b.courses((u, v, h) => [hx + 0.28 + h, v, zw - u], 0, zw - zr, ends, 1.75, plaster); b.courses((u, v, h) => [-hx - 0.28 - h, v, zr + u], 0, zw - zr, ends, 1.75, plaster)
  b.courses((u, v, h) => [-u, v, zr - 0.28 - h], -hx - 0.28, hx + 0.28, ends.filter((_, i) => i % 2 === 0), 3.2, { ...plaster, plain: true })
  for (const s of [-1, 1]) { wall(b, s, [s * (hx + 0.28), U, zw], [s * (hx - 0.5), U, zw], [s * (hx - 0.5), up, zw], [s * (hx + 0.28), up, zw], stucco); b.box(s * (hx + 0.02), U + 0.32, zw + 0.02, 0.7, uh - 0.32, 0.5, stucco, 'fblr') }
  // upper entablature, roof and gables, built with the ridge along the front
  const v = (t) => up + t
  const gut = [[0.68, v(1.06), 0.85], [0.74, v(1.14)], [0.82, v(1.22)], [0.82, v(1.28)], [0.7, v(1.28)], [0.7, v(1.14), 0.7]]
  b.frame([[-0.3, v(0.5), 0.7], [-0.3, v(0)], [0.29, v(0)], [0.29, v(0.2)], [0.33, v(0.2)], [0.33, v(0.42)], [0.42, v(0.46)], [0.42, v(0.5)], [0.32, v(0.5), 0.8], [0.32, v(0.82), 0.85], [0.4, v(0.86), 0.7], [0.64, v(0.88), 0.75], [0.64, v(1.04)], [0.68, v(1.06)]], -hx, hx, zr, zf,
    [stucco, stucco, stucco, dim(stucco, 0.7), stucco, stucco, C.gold, stucco, sky, stucco, stucco, stucco, stucco], step)
  b.frame([[0.68, v(1.06)], [0.2, v(1.08)]], -hx, hx, zr, zf, stucco, step, 'lr'); b.frame(gut, -hx, hx, zr, zf, [stucco, C.gold, stucco], step, 'fb')
  for (let i = 0; i <= 44; i += 2) b.at(-hx + i * step / 2, v(0.66), zf + 0.32, () => b.relief(Array.from({ length: 6 }, (_, k) => [Math.cos((k * pi) / 3) * 0.12, Math.sin((k * pi) / 3) * 0.12]), 0.07, i % 4 ? stucco : gilt, 0.6))
  const zc = (zf + zr) / 2, X = (zf - zr) / 2, cols = 66
  b.at(0, 0, zc, () => gable(b, {
    X, Z0: -hx, Z1: hx, slope: 0.3, cols, rows: 5, back: 2, ridge: 40, steps: 4, shades: C.tiles, ledge: v(1.07), field: sky, fieldOut: 0.22, fieldTop: v(0.84), roofY: v(1.18), eave: { y: v(1.05), inset: 0.7 }, cover: 0.44,
    rake: [[0.22, v(0.84), 0.6], [0.64, v(0.88), 0.75], [0.64, v(1.04)], ...gut], colors: [stucco, stucco, stucco, stucco, C.gold, stucco, stucco, stucco],
  }), pi / 2)
  const span = 2 * (hx + 0.7)
  for (let i = 0; i < cols; i += 3) b.at(-span / 2 + ((i + 0.5) * span) / cols, v(1.26), zf + 0.76, () => b.antefix(0.5, 0.5, 0.1, 0xf39a5c))
  for (const s of [-1, 1]) b.at(s * (hx + 0.5), v(1.24), zf + 0.5, () => b.palmette(0.9, 0.95, 0.13, C.gold, 5, true, C.red), (s * pi) / 5)
  // portico ceiling and its lamps
  for (let i = 0; i < 22; i++) {
    const x = -hx + i * step
    b.quad([x, v(0.46), zw], [x + step, v(0.46), zw], [x + step, v(0.46), zf - 0.3], [x, v(0.46), zf - 0.3], C.wood)
    b.box(x + step / 2, v(0.4), (zw + zf - 0.3) / 2, step - 0.6, 0.06, 2.9, sky, 'd')
    b.quad([x, U + 0.33, zf], [x + step, U + 0.33, zf], [x + step, U + 0.33, zw], [x, U + 0.33, zw], b.jit(0xf0d9b0, 0.05))
    if (i % 2 === 0) { const p = x + step / 2; b.at(p, v(0.42), 3, () => hanging(b, 1.1, 0.85)); lamps.push([p, up - 1.3, 3.1, 3]); if (i % 4 === 0) halos.push([p, up - 0.65, 3.3]) }
  }
  for (const s of [-1, 1]) { lamps.push([doorX + s * 3.1, 2.4, F + 1.7, 5]); halos.push([doorX + s * 3.1, 1.75, F + 1.4]) }
  lamps.push([doorX, 3.2, F - 1.6, 4])
  // The inscription is lettering on a small canvas, drawn by the game (landmark-view.js) on this panel.
  b.quad([doorX - iw / 2, iy, F + 0.1], [doorX + iw / 2, iy, F + 0.1], [doorX + iw / 2, iy + ih, F + 0.1], [doorX - iw / 2, iy + ih, F + 0.1], [0.93, 0.8, 0.56])
  return { ...finish(T, b, { cell: 0.5, lamps, halos, haloSize: 3.4, reach: 6 }), panel: [doorX, iy + ih / 2, F + 0.13, iw, ih] }
}
export const notes = [
  { kind: 'known', text: 'Catulus, consul in 78 BC, built it: 73.6 m wide, a plain squared-stone wall with six small windows, then eleven arches 7.5 m high between Doric half-columns, opening onto a corridor.' },
  { kind: 'known', text: 'An arched door led to a long stair of 66 or 67 steps. From the door you see the first two dozen climb into the dark; the rest are out of sight and are not built.' },
  { kind: 'known', text: 'Three stones: grey-brown Gabine for the walls, grey peperino for the half-columns, and pale travertine for the capitals and architrave.' },
  { kind: 'likely', text: 'The exact place of the door, left of centre where the Temple of Vespasian later blocked it, and the spacing of the arches, about 6.5 m, worked out from the width.' },
  { kind: 'guessed', text: 'The upper storey is disputed. This set-back Corinthian portico with a tiled roof is one guess; others put temples on top, or date the Corinthian pieces found below to after AD 69.' },
  { kind: 'guessed', text: 'The lower wall\'s height, about 11 m, and the spot for Catulus\'s inscription over the door. The red wall, gilded shields, railings, fire bowls and lamps are invented.' },
]
