// The distant versions of the three landmarks: the same planes and outlines as the near ones in a twentieth of the
// triangles. Their colours do not matter here: bake.mjs takes them from the near version, spot by spot, so the two
// look alike where one takes over from the other. Sizes come from portunus.js, round.js and tabularium.js.
import { builder } from './kit.js'
const pi = Math.PI, tau = 2 * pi
const W = 0xffffff
// A grid of quads over a wall map (u along, v up).
function sheet(b, map, u0, u1, v0, v1, nu, nv) {
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = u0 + ((u1 - u0) * i) / nu, c = u0 + ((u1 - u0) * (i + 1)) / nu, d = v0 + ((v1 - v0) * j) / nv, e = v0 + ((v1 - v0) * (j + 1)) / nv
    b.quad(map(a, d), map(c, d), map(c, e), map(a, e), W)
  }
}
// A pitched roof with its two gables, ridge along z: eaves at height y, half width X, rising by slope.
function pitched(b, X, z0, z1, y, slope, n, field) {
  const H = X * slope
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const a = z0 + ((z1 - z0) * i) / n, c = z0 + ((z1 - z0) * (i + 1)) / n, p = j / 2, q = (j + 1) / 2
    const P = (t, z) => [s * X * (1 - t), y + H * t + 0.08, z]
    if (s > 0) b.quad(P(p, c), P(p, a), P(q, a), P(q, c), W)
    else b.quad(P(p, a), P(p, c), P(q, c), P(q, a), W)
  }
  for (const [z, f] of [[z1, 1], [z0, -1]]) {
    // the raking cornice (a thin band) and the sunk field inside it
    const t = 0.42, zi = z - f * field
    for (const s of [-1, 1]) {
      const A = [s * X, y - 0.1, z], B = [0, y + H + 0.08, z], C = [0, y + H - t, z], D = [s * (X - t / slope), y - 0.1, z]
      if (s * f > 0) b.quad(A, B, C, D, W); else b.quad(D, C, B, A, W)
      const E = [0, y - 0.1, zi], F = [s * (X - 0.5), y - 0.1, zi], G = [0, y + H - t + 0.1, zi]
      if (s * f > 0) b.tri(E, F, G, W); else b.tri(F, E, G, W)
      // underside of the overhang
      if (s * f > 0) b.quad(C, [0, C[1], zi], [D[0], D[1], zi], D, W); else b.quad(D, [D[0], D[1], zi], [0, C[1], zi], C, W)
    }
  }
}
const spike = (b, w, h) => b.both(() => { b.tri([-w / 2, 0, 0], [w / 2, 0, 0], [0, h, 0], W); b.tri([w / 2, 0, 0], [-w / 2, 0, 0], [0, h, 0], W) })

export function portunus(T) {
  const b = builder(T, 1)
  const X = 4.775, Z0 = -11.64, Z1 = 6.71, bay = 3.0583, base = 2.5, H = 8.23, top = base + H, zc = Z1 - 2 * bay, y = (v) => top + v
  b.quad([-6.9, 0.06, 13.9], [6.9, 0.06, 13.9], [6.9, 0.06, -13.9], [-6.9, 0.06, -13.9], W)
  // podium: foot, die, cap
  const P = [[0.28, 0], [0.28, 0.3], [0, 0.5], [0, 2.1], [0.25, 2.28], [0.25, 2.5]]
  b.frame(P, -5.635, 5.635, -12.5, 12.5, W, 3.2, 'blr')
  for (const s of [-1, 1]) { b.box(s * 5.13, 0, 12.25, 1.04, 2.5, 0.56, W, 'f'); b.box(s * 4.86, 0, 10, 0.48, 2.5, 5, W, s > 0 ? 'l' : 'r') }
  b.quad([-5.85, 2.5, 7.57], [5.85, 2.5, 7.57], [5.85, 2.5, -12.7], [-5.85, 2.5, -12.7], W)
  for (const s of [-1, 1]) b.quad([s * 5.13 - 0.74, 2.5, 12.7], [s * 5.13 + 0.74, 2.5, 12.7], [s * 5.13 + 0.74, 2.5, 7.5], [s * 5.13 - 0.74, 2.5, 7.5], W)
  for (let i = 0; i < 13; i++) {
    const z = 7.59 + 0.36 * (12 - i), v = (2.5 / 13) * i, h = 2.5 / 13
    b.quad([-4.62, v, z], [4.62, v, z], [4.62, v + h, z], [-4.62, v + h, z], W); b.quad([-4.62, v + h, z], [4.62, v + h, z], [4.62, v + h, z - 0.38], [-4.62, v + h, z - 0.38], W)
  }
  const col = (x, z, ry, half) => b.at(x, base, z, () => {
    const a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau, n = half ? 4 : 8
    b.lathe([[0.64, 0], [0.62, 0.3], [0.46, 0.5], [0.455, 3.4], [0.4, H - 0.5]], n, W, a0, a1, half ? 0 : pi / 8)
    b.box(0, H - 0.52, half ? 0.2 : 0, 1.16, 0.52, half ? 0.5 : 0.9, W, half ? 'flrd' : 'fblrd')
  }, ry)
  for (const x of [-X, -X / 3, X / 3, X]) { col(x, Z1, 0); col(x, Z0, pi, 1) }
  for (const s of [-1, 1]) {
    col(s * X, Z1 - bay, (s * pi) / 2)
    for (let i = 2; i < 6; i++) col(s * X, Z1 - i * bay, (s * pi) / 2, 1)
    col(s * X, Z0, (s * pi) / 2, 1)
  }
  // cella, with the door as a dark sunk panel
  sheet(b, (u, v) => [X, v, -u], -zc, -Z0, base, top, 6, 4); sheet(b, (u, v) => [-X, v, u], Z0, zc, base, top, 6, 4); sheet(b, (u, v) => [-u, v, Z0], -X, X, base, top, 5, 4)
  const dt = 8.15, dw = 1.3
  sheet(b, (u, v) => [u, v, zc], -X, -dw - 0.4, base, dt, 2, 3); sheet(b, (u, v) => [u, v, zc], dw + 0.4, X, base, dt, 2, 3); sheet(b, (u, v) => [u, v, zc], -X, X, dt + 0.9, top, 4, 1)
  for (const s of [-1, 1]) b.box(s * (dw + 0.2), base, zc, 0.42, dt - base, 0.4, W, 'flr')
  b.box(0, dt, zc, 2 * dw + 1.7, 0.95, 0.7, W, 'flrtd')
  sheet(b, (u, v) => [u, v, zc - 0.55], -dw, dw, base, dt, 2, 4)
  b.quad([-X, top + 0.55, zc], [X, top + 0.55, zc], [X, top + 0.55, Z1], [-X, top + 0.55, Z1], W)
  // entablature
  b.frame([[-0.4, y(0.6)], [-0.4, y(0)], [0.42, y(0)], [0.45, y(0.72)], [0.43, y(0.78)], [0.43, y(1.46)], [0.9, y(1.74)], [0.92, y(1.98)], [1.1, y(2.24)]], -X, X, Z0, Z1, W, 1.55)
  pitched(b, X + 1.08, Z0 - 1.08, Z1 + 1.08, y(2.2), 0.272, 9, 0.7)
  for (const [z, f] of [[Z1 + 0.9, 1], [Z0 - 0.9, -1]]) { b.at(0, y(2.2) + 1.65, z, () => spike(b, 1.4, 1.5)); for (const s of [-1, 1]) b.at(s * (X + 0.82), y(2.25), z, () => spike(b, 0.9, 1)) }
  for (const s of [-1, 1]) b.at(s * 5.1275, base, 11.85, () => b.lathe([[0.4, 0], [0.3, 0.7], [0.56, 1.12], [0.2, 1.5], [0, 1.9]], 5, W))
  return b
}

export function round(T) {
  const b = builder(T, 1)
  const R = 7.4, base = 1.08, H = 10.63, top = base + H, N = 20, y = (v) => top + v
  b.lathe([[10.45, 0], [10.45, 0.07], [9.4, 0.07]], 30, W)
  const treads = [9.5, 9.03, 8.57, 8.1]
  treads.forEach((r, i) => b.lathe([[r, i * 0.27], [r, i * 0.27 + 0.27], [treads[i + 1] || 6.4, i * 0.27 + 0.27]], 30, W))
  b.lathe([[6.4, base], [4.6, base]], 20, W)
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) * tau) / N; b.at(R * Math.sin(a), base, R * Math.cos(a), () => {
    b.lathe([[0.6, 0], [0.57, 0.28], [0.425, 0.45], [0.42, 4.4], [0.365, H - 1.1], [0.47, H - 0.5], [0.62, H - 0.12], [0.62, H]], 6, W, 0, tau, pi / 6)
  }, a) }
  // cella: wall, door panel, two windows as dark insets
  const Rc = 4.65, gap = 1.56 / Rc, dt = 7.77
  b.lathe([[Rc + 0.26, base], [Rc + 0.14, 1.9], [Rc + 0.05, 2.05], [Rc + 0.05, 3.85]], 18, W, gap, tau - gap)
  b.lathe([[Rc, 3.85], [Rc, 5.8], [Rc, dt]], 18, W, gap, tau - gap)
  b.lathe([[Rc, dt], [Rc, 9.8], [Rc, y(0.5)]], 20, W)
  for (const s of [-1, 1]) { b.box(s * 1.62, base, 4.5, 0.44, dt - base, 0.72, W, 'flr'); const a = s * 1.012; b.at((Rc + 0.03) * Math.sin(a), 0, (Rc + 0.03) * Math.cos(a), () => { b.quad([-0.72, 3.98, 0.03], [0.72, 3.98, 0.03], [0.72, 7.14, 0.03], [-0.72, 7.14, 0.03], W); b.box(0, 7.14, 0, 2.1, 0.45, 0.5, W, 'flrtd') }, a) }
  b.box(0, dt, 4.5, 3.9, 1, 0.8, W, 'flrtd')
  sheet(b, (u, v) => [u, v, 4.0], -1.42, 1.42, base, dt, 2, 4)
  b.lathe([[Rc, y(0.45)], [7.05, y(0.45)]], 20, W)
  b.lathe([[7.03, y(0.5)], [7.03, y(0)], [7.8, y(0)], [7.85, y(0.72)], [7.83, y(0.8)], [7.83, y(1.5)], [8.36, y(1.78)], [8.4, y(2.02)], [8.6, y(2.3)]], 40, W)
  b.lathe([[8.6, y(2.3)], [6, y(2.25) + 2.44 * 0.335], [3.4, y(2.25) + 5.04 * 0.335], [0.55, y(2.25) + 7.89 * 0.335]], 40, W)
  b.at(0, y(2.17) + 8.44 * 0.93 * 0.335 - 0.1, 0, () => b.lathe([[0.95, 0], [0.55, 0.45], [0.6, 0.85], [0.2, 0.95], [0.34, 1.25], [0.2, 1.8], [0, 2.05]], 8, W))
  return b
}

export function tabularium(T) {
  const b = builder(T, 1)
  const Wd = 36.8, F = 7, B = -7, G = 11.66, foot = 11.21, pitch = 6.45, half = 1.785, spring = 5.715, colH = 8.5, doorX = -12.9
  const front = (u, v) => [u, v, F], right = (u, v) => [Wd, v, F - u], left = (u, v) => [-Wd, v, B + u], back = (u, v) => [-u, v, B]
  b.box(0, -2, 0, 2 * Wd + 0.8, 2.02, F - B + 0.8, W, 'blr')
  b.quad([-38.6, 0.07, 10.9], [38.6, 0.07, 10.9], [38.6, 0.07, 7], [-38.6, 0.07, 7], W)
  // lower wall round the doorway
  sheet(b, front, -Wd, doorX - 1.5, 0, foot, 8, 4); sheet(b, front, doorX + 1.5, Wd, 0, foot, 17, 4); sheet(b, front, doorX - 1.5, doorX + 1.5, 4.7, foot, 1, 3)
  sheet(b, right, 0, 14, 0, foot, 4, 3); sheet(b, left, 0, 14, 0, foot, 4, 3); sheet(b, back, -Wd, Wd, 0, G + colH, 14, 4)
  for (let i = 0; i < 6; i++) { const z = F - 0.9 * i, v = i * 0.6; b.quad([doorX - 1.5, v, z], [doorX + 1.5, v, z], [doorX + 1.5, v + 0.9, z - 0.9], [doorX - 1.5, v + 0.9, z - 0.9], W) }
  for (const s of [-1, 1]) { const x = doorX + s * 1.42; const q = [[x, 0, F + 0.05], [x, 0, F - 5], [x, 4.6, F - 5], [x, 4.6, F + 0.05]]; if (s < 0) b.quad(...q, W); else b.quad(...q.reverse(), W) }
  for (let i = -1; i < 5; i++) b.quad([i * pitch - 0.5, 7.08, F + 0.03], [i * pitch + 0.5, 7.08, F + 0.03], [i * pitch + 0.5, 8.85, F + 0.03], [i * pitch - 0.5, 8.85, F + 0.03], W)
  b.quad([doorX - 4.3, 6.02, F + 0.1], [doorX + 4.3, 6.02, F + 0.1], [doorX + 4.3, 7.92, F + 0.1], [doorX - 4.3, 7.92, F + 0.1], W)
  for (const s of [-1, 1]) b.at(doorX + s * 3.1, 0.07, F + 1.35, () => b.lathe([[0.4, 0], [0.3, 0.8], [0.6, 1.2], [0.2, 1.6], [0, 2.05]], 5, W))
  b.frame([[0, foot], [0.3, foot + 0.2], [0.3, foot + 0.38], [-0.1, G]], -Wd, Wd, B, F, W, 6.45)
  // gallery: eleven arches
  b.at(0, G, F, () => {
    for (let k = -5; k <= 5; k++) {
      const x = k * pitch, e = pitch / 2, n = 6
      for (const s of [-1, 1]) {
        const q = [[x + s * half, 0, 0], [x + s * e, 0, 0], [x + s * e, spring, 0], [x + s * half, spring, 0]]
        if (s > 0) b.quad(...q, W); else b.quad(...q.reverse(), W)
        const r = [[x + s * half, 0, 0], [x + s * half, 0, -1.5], [x + s * half, spring, -1.5], [x + s * half, spring, 0]]
        if (s < 0) b.quad(...r, W); else b.quad(...r.reverse(), W)
      }
      for (let i = 0; i < n; i++) {
        const a = pi - (i * pi) / n, c = pi - ((i + 1) * pi) / n, p = [x + Math.cos(a) * half, spring + Math.sin(a) * half], q = [x + Math.cos(c) * half, spring + Math.sin(c) * half]
        const P = x - e + (pitch * i) / n, Q = x - e + (pitch * (i + 1)) / n
        b.quad([i ? p[0] : x - half, p[1], 0], [q[0], q[1], 0], [Q, colH, 0], [P, colH, 0], W)
        if (!i) b.tri([x - e, spring, 0], [x - half, spring, 0], [x - e, colH, 0], W)
        if (i === n - 1) b.tri([x + half, spring, 0], [x + e, spring, 0], [x + e, colH, 0], W)
        b.quad([q[0], q[1], 0], [p[0], p[1], 0], [p[0], p[1], -1.5], [q[0], q[1], -1.5], W)
      }
      b.quad([x - half, 0.5, -0.5], [x + half, 0.5, -0.5], [x + half, 1.03, -0.5], [x - half, 1.03, -0.5], W)
    }
    for (const s of [-1, 1]) { const p = [5.5 * pitch, Wd].map((v) => v * s).sort((m, n) => m - n); b.quad([p[0], 0, 0], [p[1], 0, 0], [p[1], colH, 0], [p[0], colH, 0], W) }
    for (let i = 0; i < 12; i++) b.at((i - 5.5) * pitch, 0, 0.04, () => {
      b.lathe([[0.76, 0], [0.72, 0.42], [0.59, 0.5], [0.57, 4], [0.5, colH - 0.6]], 4, W, -pi / 2, pi / 2)
      b.box(0, colH - 0.42, 0.16, 1.62, 0.42, 1.3, W, 'flrd')
    })
  })
  sheet(b, (u, v) => right(u, v), 0, 14, G, G + colH, 4, 3); sheet(b, (u, v) => left(u, v), 0, 14, G, G + colH, 4, 3)
  sheet(b, (u, v) => [u, v, 0.5], -35.5, 35.5, G, G + colH + 1.4, 22, 3)
  sheet(b, (u, v) => [u, G + 0.01, -v], -35.5, 35.5, -F, -0.5, 11, 2)
  // Doric entablature
  const E = G + colH, y = (v) => E + v
  b.frame([[-0.2, y(0)], [0.5, y(0)], [0.56, y(0.76)], [0.46, y(0.8)], [0.46, y(1.72)], [1.1, y(1.9)], [1.22, y(2.36)], [0.4, y(2.4)], [0.4, y(2.76)], [-1.9, y(2.78)]], -Wd, Wd, B, F, W, 3.225)
  // upper portico
  const U = y(2.78), uh = 5.05, zf = 4.95, zw = 0.9, zr = -6.1, hx = 35.475, step = pitch / 2, up = U + uh, v = (t) => up + t
  b.frame([[0.75, U], [0.75, U + 0.16], [0.5, U + 0.32], [-0.5, U + 0.32]], -hx, hx, zr, zf, W, 6.45, 'flr')
  for (let i = 0; i < 23; i++) b.at(-hx + i * step, U + 0.32, zf, () => b.lathe([[0.46, 0], [0.34, 0.38], [0.29, uh - 1], [0.48, uh - 0.34]], 5, W))
  const bands = [0.3, 1.65, 1.8, 4.4, 4.55, 5.55]
  for (let j = 0; j < 5; j++) sheet(b, (u, q) => [u, q, zw], -hx, hx, U + bands[j], U + bands[j + 1], 44, 1)
  sheet(b, (u, q) => [u, U + 0.33, -q], -hx, hx, -zf, -zw, 11, 1)
  sheet(b, (u, q) => [hx + 0.28, q, -u], -zw, -zr, U, up, 3, 2); sheet(b, (u, q) => [-hx - 0.28, q, u], zr, zw, U, up, 3, 2); sheet(b, (u, q) => [-u, q, zr - 0.28], -hx, hx, U, up, 12, 1)
  b.frame([[-0.3, v(0.46)], [-0.3, v(0)], [0.31, v(0)], [0.42, v(0.48)], [0.32, v(0.52)], [0.34, v(0.84)], [0.64, v(0.9)], [0.64, v(1.05)], [0.82, v(1.26)]], -hx, hx, zr, zf, W, step)
  sheet(b, (u, q) => [u, v(0.45), q], -hx, hx, zw, zf - 0.3, 11, 1)
  b.at(0, 0, (zf + zr) / 2, () => pitched(b, (zf - zr) / 2 + 0.8, -hx - 0.8, hx + 0.8, v(1.24), 0.3, 22, 0.55), pi / 2)
  return b
}
