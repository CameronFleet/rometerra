// The round temple by the Tiber.
import { builder, finish, C, dim, atticBase, corinthian, lionHead, hanging, lowGate } from './kit.js'
import { hercules } from './figures.js'
const pi = Math.PI, tau = 2 * pi
const marble = [1.18, 1.16, 0.91], face = [1.12, 1.07, 0.79], step = [1.05, 0.96, 0.67], sky = 0x2b86a0, olive = 0x86a043, gilt = [1.2, 0.66, 0.1]
const R = 7.4, base = 1.08, H = 10.63, top = base + H, N = 20
const polar = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)]

export function build(T) {
  const b = builder(T, 5)
  const around = (a, r, y, fn) => b.at(r * Math.sin(a), y, r * Math.cos(a), fn, a)
  const y = (v) => top + v
  // ---- paving ring, four steps, floor
  b.lathe([[10.45, -0.02], [10.45, 0.05], [9.4, 0.05]], 60, 0xb48658)
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40 + 0.006, c = ((i + 1) * tau) / 40 - 0.006
    b.quad(polar(10.42, a, 0.07), polar(10.42, c, 0.07), polar(9.4, c, 0.07), polar(9.4, a, 0.07), b.jit(0xe6c390, 0.06))
  }
  const treads = [9.5, 9.03, 8.57, 8.1]
  treads.forEach((r, i) => {
    const q = treads[i + 1] || 7.95, v = i * 0.27
    b.lathe([[r, v, 0.78], [r, v + 0.27, 0.98]], 60, i % 2 ? step : dim(step, 0.95))
    for (let k = 0; k < 60; k++) { const p = (k * tau) / 60, s = p + tau / 60; b.quad(polar(r, p, v + 0.27), polar(r, s, v + 0.27), polar(q, s, v + 0.27), polar(q, p, v + 0.27), k % 3 ? step : dim(step, 0.94)) }
  })
  for (const [r, q, n] of [[7.95, 6.3, 40], [6.3, 4.5, 20], [4.5, 0, 12]]) for (let k = 0; k < n; k++) {
    const p = (k * tau) / n, s = p + tau / n, c = b.jit(0xf6dfb6, 0.05)
    if (q) b.quad(polar(r, p, base), polar(r, s, base), polar(q, s, base), polar(q, p, base), c); else b.tri(polar(r, p, base), polar(r, s, base), [0, base, 0], c)
  }
  // ---- twenty Corinthian columns; the door looks out between two of them
  const r0 = 0.435, r1 = 0.37, bh = 0.44, ch = 1.08
  for (let i = 0; i < N; i++) around(((i + 0.5) * tau) / N, R, base, () => {
    atticBase(b, r0, bh, marble, { n: 12, plinth: false, wide: 1.4 })
    b.at(0, bh, 0, () => b.shaft(r0, r1, H - bh - ch, 16, marble, { rings: 1 }))
    b.at(0, H - ch, 0, () => corinthian(b, r1, ch, marble, gilt))
  })
  // ---- cella: high plinth, upright slabs, then regular courses
  const Rc = 4.65, map = (u, v, h) => polar(Rc + h, u / Rc, v), turn = pi * Rc
  const rows = [3.98]
  for (let i = 1; i <= 13; i++) rows.push(3.98 + i * 0.632)
  const dTop = rows[6], dHalf = 1.42, hole = [2 * turn - 1.52, 2 * turn + 1.52, 0, dTop]
  const wa = 1.012, wHalf = 0.72, w0 = rows[0], w1 = rows[5]
  const wins = [-1, 1].map((s) => [2 * turn + s * wa * Rc - wHalf, 2 * turn + s * wa * Rc + wHalf, w0, w1])
  const dress = { color: face, vary: 0.035, joint: 0.045, sunk: 0.035, jointShade: 0.76, holes: [hole, ...wins] }
  b.courses(map, turn, 3 * turn, rows, (2 * turn) / 24, dress)
  b.courses((u, v, h) => map(u, v, h + 0.05), turn, 3 * turn, [1.98, 3.84], (2 * turn) / 32, { ...dress, vary: 0.05, joint: 0.055 })
  const gap = 1.56 / Rc
  b.lathe([[Rc + 0.26, base, 0.8], [Rc + 0.26, base + 0.2], [Rc + 0.14, base + 0.32], [Rc + 0.14, 1.86], [Rc + 0.2, 1.92], [Rc + 0.05, 1.99, 0.85]], 36, marble, gap, tau - gap)
  b.lathe([[Rc + 0.04, 3.82, 0.7], [Rc + 0.15, 3.88], [Rc + 0.15, 3.97], [Rc, 4.0]], 36, marble, gap, tau - gap)
  b.lathe([[Rc, top - 0.16, 0.7], [Rc + 0.16, top - 0.02], [Rc + 0.16, y(0.12)], [Rc + 0.05, y(0.12)], [Rc + 0.05, y(0.6)]], 40, [marble, gilt, marble, marble])
  // backing behind the joints
  const wg = wHalf / Rc, mask = dim(face, 0.55), q = Rc - 0.13
  b.lathe([[q, dTop], [q, top]], 40, mask); b.lathe([[q, w1], [q, dTop]], 40, mask, gap, tau - gap); b.lathe([[q, base], [q, w0]], 40, mask, gap, tau - gap)
  for (const [a, c, n] of [[gap, wa - wg, 4], [wa + wg, tau - wa - wg, 28], [tau - wa + wg, tau - gap, 4]]) b.lathe([[q, w0], [q, w1]], n, mask, a, c)
  // room and statue
  b.lathe([[4.05, 11.2, 0.8], [4.05, 6.2], [4.05, 3.0]], 20, 0x9c2b22, 0.36, tau - 0.36); b.lathe([[4.05, 3.0], [4.05, base, 0.8]], 20, C.wine, 0.36, tau - 0.36)
  b.lathe([[0, 11.2], [4.45, 11.2]], 16, C.wood)
  b.at(0, base, -0.9, () => {
    b.box(0, 0, 0, 2.2, 0.22, 2, marble); b.box(0, 0.22, 0, 1.7, 0.95, 1.5, 0x2a7f8a); b.box(0, 1.17, 0, 1.95, 0.18, 1.75, marble)
    b.at(0, 1.35, 0, () => hercules(b, [1.2, 0.68, 0.16], 0xa04a22), 0, 3.75)
  })
  // ---- door: tall marble frame, bronze leaves standing open
  const z = 4.5
  for (const s of [-1, 1]) {
    b.box(s * (dHalf + 0.2), base, z, 0.44, dTop - base + 0.06, 0.72, marble, 'fblr')
    b.box(s * (dHalf + 0.12), base, 3.95, 0.24, dTop - base + 0.06, 0.6, marble, s > 0 ? 'l' : 'r')
    b.box(s * (dHalf + 0.34), base, z + 0.06, 0.12, dTop - base + 0.4, 0.74, gilt, 'flr')
    b.box(s * (dHalf + 0.56), dTop - 0.5, z + 0.1, 0.22, 1.0, 0.62, marble, 'flrd')
    b.at(s * (dHalf - 0.05), base, z - 0.2, () => {
      const w = 1.32, h = 6.45
      b.box((-s * w) / 2, 0.03, 0, w, h, 0.12, 0x3f7f78)
      for (const f of [-1, 1]) {
        for (const [v, q] of [[0.4, 1.7], [2.45, 1.7], [4.5, 1.6]]) b.box((-s * w) / 2, v, f * 0.07, w * 0.7, q, 0.04, 0x58a096)
        for (const v of [0.14, 2.21, 4.26, 6.24]) for (const x of [0.14, 0.66, 1.18]) b.box(-s * x, v, f * 0.08, 0.13, 0.13, 0.08, gilt, 'flrt')
      }
    }, s * 1.15)
  }
  b.box(0, dTop, z, 2 * dHalf + 0.84, 0.42, 0.72, marble, 'fblrd'); b.box(0, dTop + 0.42, z + 0.02, 2 * dHalf + 0.95, 0.24, 0.72, sky, 'flr')
  b.frame([[0, dTop + 0.64, 0.7], [0.12, dTop + 0.72], [0.3, dTop + 0.8], [0.3, dTop + 0.94], [0.38, dTop + 1.04], [-0.3, dTop + 1.1]], -dHalf - 0.56, dHalf + 0.56, z - 0.4, z + 0.36, marble, 9, 'flr')
  b.box(0, base, z + 0.05, 2 * dHalf + 0.6, 0.1, 0.9, marble)
  b.at(0, base + 0.1, z + 0.1, () => lowGate(b, 2 * dHalf))
  // ---- the two windows
  for (const s of [-1, 1]) around(s * wa, Rc - 0.02, 0, () => b.both(() => {
    for (const k of [-1, 1]) b.box(k * (wHalf + 0.06), w0, 0, 0.26, w1 - w0, 0.36, marble, 'flr')
    b.box(0, w1, 0, 2 * wHalf + 0.5, 0.3, 0.42, marble, 'flrd'); b.box(0, w1 + 0.3, 0.05, 2 * wHalf + 0.8, 0.16, 0.6, marble, 'flrtd'); b.box(0, w0 - 0.14, 0.04, 2 * wHalf + 0.6, 0.2, 0.5, marble, 'flrtd')
    b.quad([-wHalf, w1, -0.3], [wHalf, w1, -0.3], [wHalf, w1, -0.1], [-wHalf, w1, -0.1], dim(marble, 0.6)); b.quad([-wHalf, w0 + 0.06, -0.1], [wHalf, w0 + 0.06, -0.1], [wHalf, w0 + 0.06, -0.3], [-wHalf, w0 + 0.06, -0.3], marble)
    b.lit(2.4, () => b.quad([-wHalf, w0, -0.3], [wHalf, w0, -0.3], [wHalf, w1, -0.3], [-wHalf, w1, -0.3], [0.12, 0.06, 0.035]))
    for (let i = 0; i < 4; i++) b.box((i - 1.5) * 0.32, w0, -0.12, 0.06, w1 - w0, 0.06, 0x3f7f78, 'flr')
    for (let i = 1; i < 6; i++) b.box(0, w0 + ((w1 - w0) * i) / 6, -0.12, 2 * wHalf, 0.06, 0.06, 0x3f7f78, 'ftd')
  }))
  // ---- coffered ceiling of the ring
  b.lathe([[Rc, y(0.5)], [7.05, y(0.5)]], 40, C.wood)
  for (let i = 0; i < 40; i++) around(((i + 0.5) * tau) / 40, 5.98, y(0.5), () => {
    b.box(0, -0.05, 0, 0.72, 0.05, 1.7, gilt, 'd'); b.box(0, -0.07, 0, 0.54, 0.05, 1.5, i % 2 ? sky : 0xb8342a, 'd'); b.box(0, -0.1, 0, 0.26, 0.05, 0.26, gilt, 'flrbd', pi / 4)
  })
  // ---- entablature
  b.lathe([[7.03, y(0.52), 0.8], [7.03, y(0)], [7.78, y(0)], [7.78, y(0.2)], [7.82, y(0.2)], [7.82, y(0.42)], [7.86, y(0.42)], [7.86, y(0.62)], [7.97, y(0.7), 0.9], [7.97, y(0.77)], [7.83, y(0.77), 0.7]], 60,
    [marble, marble, marble, dim(marble, 0.7), marble, dim(marble, 0.7), marble, gilt, marble, marble])
  b.lathe([[7.83, y(0.77), 0.8], [7.83, y(1.5), 0.85]], 80, sky)
  b.lathe([[7.83, y(1.5), 0.7], [7.94, y(1.58)], [7.94, y(1.77), 0.62], [8.36, y(1.79), 0.8], [8.36, y(2.0)], [8.42, y(2.04), 0.85], [8.48, y(2.14)], [8.6, y(2.25)], [8.6, y(2.33)], [8.44, y(2.33)], [8.44, y(2.1), 0.7]], 60,
    [marble, 0xb8342a, marble, marble, marble, marble, gilt, marble, marble, marble])
  for (let i = 0; i < 100; i++) around((i * tau) / 100, 8.02, y(1.59), () => b.box(0, 0, 0, 0.29, 0.18, 0.22, marble, 'flrd'))
  // frieze: olive wreaths over the openings, rosettes over the columns; lion heads and tile ends above
  for (let i = 0; i < N; i++) {
    around((i * tau) / N, 7.84, y(1.135), () => b.at(0, 0, 0, () => {
      for (let k = 0; k < 10; k++) b.lathe([[0.31, 0, 0.7], [0.27, 0.1], [0.16, 0, 0.6]], 1, k % 2 ? gilt : olive, (k * tau) / 10, ((k + 1) * tau) / 10)
    }, 0, 1, pi / 2))
    around(((i + 0.5) * tau) / N, 7.84, y(1.135), () => {
      const g = (r, n) => Array.from({ length: n }, (_, k) => [Math.cos((k * tau) / n) * r, Math.sin((k * tau) / n) * r])
      b.relief(g(0.25, 8), 0.08, marble, 0.66, 0.7); b.at(0, 0, 0.06, () => b.relief(g(0.11, 5), 0.08, gilt, 0.5, 0.8))
    })
    around(((i + 0.5) * tau) / N, 8.5, y(2.17), () => lionHead(b, 0.23, C.gold))
  }
  // ---- low cone of marble tiles
  const cols = 40, eave = 8.44, rise = 0.335
  b.tiles((u, s, h) => { const r = eave * (1 - 0.93 * s); return polar(r, u * tau, y(2.17) + (eave - r) * rise + h) }, cols, 7, [0xf6ebd2, 0xeadcc0, 0xfbf2de, 0xe5d8bd], { cover: 0.36, high: 0.14, lip: 0.06, vary: 0.04 })
  for (let i = 0; i < cols; i++) around(((i + 0.5) * tau) / cols, 8.5, y(2.31), () => b.antefix(0.42, 0.5, 0.1, marble))
  const apex = y(2.17) + eave * 0.93 * rise
  b.at(0, apex - 0.1, 0, () => {
    b.lathe([[0.95, 0, 0.8], [0.9, 0.24], [0.62, 0.36], [0.5, 0.42, 0.8], [0.42, 0.62], [0.6, 0.76], [0.6, 0.86], [0.2, 0.9]], 14, marble)
    for (let i = 0; i < 8; i++) b.at(0, 0.86, 0, () => { b.quad([-0.15, 0, 0.16], [0.15, 0, 0.16], [0.17, 0.4, 0.38], [-0.17, 0.4, 0.38], gilt, 0.7, 0.7, 1, 1); b.tri([-0.17, 0.4, 0.38], [0.17, 0.4, 0.38], [0, 0.44, 0.66], gilt) }, (i * tau) / 8)
    b.at(0, 0.9, 0, () => b.lathe([[0.16, 0, 0.7], [0.34, 0.3], [0.33, 0.55], [0.2, 0.85], [0, 1.12]], 9, [gilt, dim(gilt, 0.85), gilt, dim(gilt, 0.9)]))
  })
  // ---- lamps
  const lamps = [[0, 8.6, 1.6, 8]], halos = [[0, 8.9, 1.6]]
  b.at(0, 11.2, 1.6, () => hanging(b, 2.5, 1.2))
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) * tau) / 10
    around(a, 5.95, y(0.42), () => hanging(b, 2.5, 1))
    lamps.push([...polar(6.05, a, y(-2.5)), 3.4]); halos.push(polar(6.05, a, y(-1.95)))
  }
  return finish(T, b, { cell: 0.32, lamps, halos, haloSize: 2.6, reach: 7 })
}
export const notes = [
  { kind: 'known', text: 'Twenty fluted Corinthian columns, 10.6 m tall, ring a round cella. It stands on steps, not a podium, and the door faces a gap between two columns.' },
  { kind: 'known', text: 'The columns and cella face are Greek marble. The wall has a high plinth, thin upright slabs, then marble cut like regular blocks. The ceiling around it was coffered.' },
  { kind: 'likely', text: 'Built about 120–90 BC, and probably the oldest marble building still standing in Rome.' },
  { kind: 'likely', text: 'A low cone of marble tiles fits better than the domes once drawn here. The two windows beside the door are included, though some think them medieval.' },
  { kind: 'guessed', text: 'Everything above the columns is a design of our own: the blue frieze, olive wreaths, lion heads, gilding and pine cone. The original colours are uncertain. The lamps are invented too.' },
  { kind: 'guessed', text: 'The look of the statue. This Hercules has his usual club, lion skin and apples; a base found nearby names Scopas the Younger, but nobody knows how the real statue looked.' },
]
