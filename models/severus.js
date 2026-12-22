// The Arch of Septimius Severus at the head of the Forum, soon after AD 212: `outside` (the arch, its steps and vaults, the text and the bronzes on top), `reliefs` (war panels, small frieze, spandrels, plinths; a piece of
// their own for finer shading), `square` (paving for the explorer only; the city has its own). All measures come from D in gallery/plan/severus.js; heights there and here are above the arch's own floor, D.up over the square.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, on, pane, skin, around, lid, swell } from '../kit/forum.js'
import { C, dim, mix, bar } from '../kit/parts.js'
import { D, LAMPS } from '../gallery/plan/severus.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, round } = Math, range = (n) => Array.from({ length: n }, (_, i) => i)
const F = D.up, MARBLE = [1.1, 1.02, 0.8], PALE = S.luna, TRIM = S.ivory, WARM = S.shade, SHAFT = [1.06, 1.06, 0.95], GROUND = 0x8a3428, SKY = 0x2f6480, FLESH = 0xe0a884, LEAF = 0x6f8a3c, GOLD = [1.1, 0.66, 0.15]
const both = (fn) => { for (const e of [1, -1]) fn(faceTo(0, 0, e > 0 ? 0 : pi), e) } // the two faces: h is the distance from the arch's middle
const LEFT = [-1, 1]

const SIDES = { mid: [5, 9, 15], side: [5, 7, 9], cross: [0, 8, 8] } // how many straight pieces each arch is made of, by level: the wall, the ring and the vault must agree
// ---------------------------------------------------------------------------------------------- the body
// Beam and attic step forward: the beam over each column by itself, the attic only over the outer ones.
const stepped = (X, z, Z, list, w) => { const f = [[-X, z], ...list.flatMap((x) => [[x - w, z], [x - w, Z], [x + w, Z], [x + w, z]]), [X, z]]; return [...f, ...f.map(([p, q]) => [-p, -q])] }
const COLS = [-D.cols[1], -D.cols[0], D.cols[0], D.cols[1]], BEAM = stepped(D.X, D.Z, D.colZ + 0.4, COLS, 0.4), ATTIC = stepped(D.X, D.Z, D.Z + 0.7, [-D.cols[1], D.cols[1]], 0.44)
// A closed ring of corners in the order `around` wants (front left to right first), from its bounds.
const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]
const piers = []
for (const s of LEFT) { const [a, b] = s > 0 ? [D.half, D.in1] : [-D.in1, -D.half], [c, d] = s > 0 ? [D.out0, D.X] : [-D.X, -D.out0]; piers.push(['in', a, b, D.rc, D.Z], ['in', a, b, -D.Z, -D.rc], ['out', c, d, -D.Z, D.Z]) }

function walls(b) {
  const L = b.level, fine = L === 2, stone = { course: 1.55, block: 3.6, vary: 0.045 }
  both((m, front) => {
    const w = (u, v, h) => m(u, v, h + D.Z)
    for (const s of LEFT) {
      const strip = (a, c, y0, y1, o = stone) => K.ashlar(b, w, s > 0 ? a : -c, s > 0 ? c : -a, y0, y1, MARBLE, o)
      strip(D.half, D.in1, -F, D.springS); strip(D.out0, D.X, -F, D.springS); strip(D.half, D.cols[0] - D.pil, D.springS, D.spring); strip(D.cols[1] + D.pil, D.X, D.springS, D.order)
      // side bay: the wall round the arch, up to the moulding under the small procession
      const c = s * D.side, at = (u, v, h) => w(u + c, v, h)
      head(b, at, D.rs, D.springS, D.cols[1] - D.pil - D.side, D.band, GROUND, SIDES.side[L])
      rim(b, at, D.rs, D.springS, D.ringS, 0.1, SIDES.side[L])
    }
    head(b, w, D.r, D.spring, D.cols[0] - D.pil, D.order, GROUND, SIDES.mid[L])
    rim(b, w, D.r, D.spring, D.ring, 0.13, SIDES.mid[L])
    // flat pilasters behind the columns
    for (const x of COLS) on(b, w, x, D.block, 0, () => {
      const h = D.order - D.block, o = D.pilOut, p = D.pil, cap = 0.95
      if (!L) return
      b.box(0, 0, o / 2, 2 * p, h - cap, o, SHAFT, 'flr'); b.box(0, 0, o / 2 + 0.05, 2 * p + 0.16, 0.4, o + 0.1, PALE, 'flrt')
      b.quad([-p, h - cap, o], [p, h - cap, o], [p + 0.08, h - 0.12, o + 0.12], [-p - 0.08, h - 0.12, o + 0.12], WARM); b.box(0, h - 0.13, o / 2 + 0.07, 2 * p + 0.2, 0.13, o + 0.14, PALE, 'flrd')
      for (const q of LEFT) b.quad(...((e) => (q > 0 ? e : e.reverse()))([[q * p, h - cap, o], [q * p, h - cap, 0], [q * (p + 0.08), h - 0.12, 0], [q * (p + 0.08), h - 0.12, o + 0.12]]), WARM)
      if (!fine) return
      for (let i = 0; i < 3; i++) { const c = (i - 1) * 0.25; b.quad([c - 0.035, 0.5, o + 0.03], [c + 0.035, 0.5, o + 0.03], [c + 0.035, h - cap - 0.1, o + 0.03], [c - 0.035, h - cap - 0.1, o + 0.03], dim(SHAFT, 0.62)) }
      for (let i = 0; i < 3; i++) { const c = (i - 1) * 0.29; b.quad([c - 0.12, h - cap + 0.02, o + 0.05], [c + 0.12, h - cap + 0.02, o + 0.05], [c + 0.1, h - cap + 0.46, o + 0.2], [c - 0.1, h - cap + 0.46, o + 0.2], PALE, 0.7, 0.7, 1, 1) }
    })
  })
  // the two ends: plain, with a small door high up in the south one
  for (const s of LEFT) {
    const m = faceTo(s * D.X, 0, (s * pi) / 2)
    K.ashlar(b, m, -D.Z, D.Z, -F, D.order, MARBLE, stone)
    const foot = [[0.09, -F], [0.09, D.foot], [0.02, 1.76, 0.8], [0, D.dieLow]]
    if (L) around(b, s > 0 ? [[D.X - 0.27, D.Z], [D.X, D.Z], [D.X, -D.Z], [D.X - 0.27, -D.Z]] : [[-D.X + 0.27, -D.Z], [-D.X, -D.Z], [-D.X, D.Z], [-D.X + 0.27, D.Z]], foot, [TRIM, PALE, WARM], { open: true })
    if (L) K.run(b, m, -D.Z, D.Z, [[0, 11.95], [0.07, 12], [0.07, 12.12], [0, 12.17]], PALE, { step: 99 })
    if (s < 0) {
      const { z, y, w, h } = D.door
      if (!L) { pane(b, m, z - w / 2, z + w / 2, y, y + h, 0.02, C.dark); continue }
      pane(b, m, z - w / 2, z + w / 2, y, y + h, 0.04, C.wood); if (!fine) continue
      for (const [u0, v0, u1, v1] of [[z - w / 2 - 0.07, y, z - w / 2 - 0.07, y + h], [z + w / 2 + 0.07, y, z + w / 2 + 0.07, y + h], [z - w / 2 - 0.14, y + h + 0.08, z + w / 2 + 0.14, y + h + 0.08]]) bar(b, m, u0, v0, u1, v1, 0.14, 0.12, PALE)
      for (const q of [0.45, 1.35]) bar(b, m, z - w / 2 + 0.04, y + q, z + w / 2 - 0.04, y + q, 0.09, 0.075, S.bronze)
    }
  }
}
// The wall round an arch's head, from the springing up to `top`, cut exactly at the arch's edges.
function head(b, m, rr, spring, wide, top, color, n) {
  const U = [-wide, ...range(n + 1).map((i) => -cos((i * pi) / n) * rr), wide], Y = (i) => (i <= 1 || i >= n + 1 ? spring : spring + sin(((i - 1) * pi) / n) * rr)
  for (let i = 0; i <= n + 1; i++) b.quad(m(U[i], Y(i), 0), m(U[i + 1], Y(i + 1), 0), m(U[i + 1], top, 0), m(U[i], top, 0), color)
}
// The moulded face of an arch: two steps and an outer band.
function rim(b, m, r, spring, wide, out, n) {
  const L = b.level, Q = (a, q, h) => m(-cos(a) * q, spring + sin(a) * q, h), S3 = L === 2 ? wide < 0.3 ? [[r, out, PALE], [r + wide * 0.62, out, S.gilt], [r + wide, out]] : [[r, out - 0.05, PALE], [r + wide * 0.55, out, PALE], [r + wide * 0.8, out, S.gilt], [r + wide, out]] : [[r, out, PALE], [r + wide, out]]
  if (!L) n = 5
  for (let i = 0; i < n; i++) {
    const a = (pi * i) / n, c = (pi * (i + 1)) / n
    for (let k = 0; k < S3.length - 1; k++) { const [q, h, col] = S3[k], p = S3[k + 1][0]; b.quad(Q(a, q, h), Q(c, q, h), Q(c, p, h), Q(a, p, h), col); if (k && h > S3[k - 1][1]) b.quad(Q(a, q, S3[k - 1][1]), Q(c, q, S3[k - 1][1]), Q(c, q, h), Q(a, q, h), dim(PALE, 0.6)) }
    if (L) { const [q, h] = S3.at(-1); b.quad(Q(a, q, h), Q(c, q, h), Q(c, q, 0), Q(a, q, 0), dim(TRIM, 0.95)); b.quad(Q(a, r, 0), Q(c, r, 0), Q(c, r, S3[0][1]), Q(a, r, S3[0][1]), dim(TRIM, 0.7)) }
  }
}
// The three ways through, the two small passages across, their vaults and floors.
function ways(b) {
  const L = b.level, fine = L === 2, tile = { du: fine ? 3.5 : 9, dv: fine ? 2.2 : 9, vary: 0.03 }
  for (const s of LEFT) for (const [x, dir, top, holed] of [[D.half, -s, D.spring, true], [D.in1, s, D.springS, true], [D.out0, -s, D.springS, false]]) {
    const m = faceTo(s * x, 0, (dir * pi) / 2), q = D.rc + 0.36, hat = D.springC + D.rc + 0.36
    if (!holed) { skin(b, m, -D.Z, D.Z, 0, top, MARBLE, tile); continue }
    skin(b, m, -D.Z, D.Z, 0, D.springC, MARBLE, { ...tile, holes: [[-D.rc, D.rc, -1, 9]] }); skin(b, m, -D.Z, D.Z, D.springC, top, MARBLE, { ...tile, holes: [[-q, q, 0, hat]] })
    head(b, m, D.rc, D.springC, q, hat, MARBLE, SIDES.cross[L]); rim(b, m, D.rc, D.springC, D.ringC, 0.06, SIDES.cross[L])
  }
  for (const s of LEFT) { // across: two walls and a vault, painted squares in it
    const m = faceTo(s * D.half, 0, (-s * pi) / 2), deep = D.in1 - D.half
    K.archWay(b, m, D.rc, D.springC, deep, MARBLE, dim(TRIM, 0.85), 8)
    if (fine) for (let i = 1; i < 7; i++) for (let j = 0; j < 4; j++) { const Q = (t, h) => m(cos((t * pi) / 8) * (D.rc - 0.03), D.springC + sin((t * pi) / 8) * (D.rc - 0.03), h), h = -deep * ((j + 0.2) / 4), g = -deep * ((j + 0.8) / 4); b.quad(Q(i + 0.2, h), Q(i + 0.8, h), Q(i + 0.8, g), Q(i + 0.2, g), (i + j) % 2 ? SKY : GROUND) }
  }
  // vaults: the great one ten coffers long and fifteen round, the side ones smaller
  coffered(b, 0, D.r, D.spring, D.Z, SIDES.mid[L], fine ? 10 : 5, 0.13, SKY)
  for (const s of LEFT) coffered(b, s * D.side, D.rs, D.springS, D.Z, SIDES.side[L], fine ? 8 : 4, 0, GROUND)
  // mouldings the arches spring from; they run on round the piers
  const M = (y, h, o) => (fine ? [[0, y, 0.7], [o * 0.35, y + h * 0.12], [o * 0.35, y + h * 0.42], [o, y + h * 0.66, 0.8], [o, y + h * 0.96], [0, y + h]] : [[0, y, 0.7], [o, y + h * 0.6], [o, y + h * 0.95], [0, y + h]]), tones = fine ? [TRIM, S.gilt, WARM, PALE, TRIM] : [TRIM, PALE, TRIM]
  for (const [kind, x0, x1, z0, z1] of piers) {
    around(b, rect(x0, x1, z0, z1), M(D.springC - 0.42, 0.42, 0.16), tones)
    if (kind === 'out') around(b, rect(x0, x1, z0, z1), M(D.springS - 0.47, 0.47, 0.27), tones)
  }
  for (const s of LEFT) {
    const p = D.cols[0] - D.pil, q = D.cols[0] + D.pil, turn = (l) => (s > 0 ? l : l.map(([x, z]) => [-x, -z]))
    around(b, turn([[p, -D.Z], [D.half, -D.Z], [D.half, D.Z], [p, D.Z]]), M(D.spring - 0.66, 0.66, 0.34), tones, { open: true })
    around(b, turn([[q, D.Z], [D.in1, D.Z], [D.in1, -D.Z], [q, -D.Z]]), M(D.springS - 0.47, 0.47, 0.27), tones, { open: true })
  }
  // floors
  const slabs = (x0, x1, z0, z1, nx, nz) => K.paving(b, { x0, x1, z0, z1, y: 0, nx: fine ? nx : 1, nz: fine ? nz : 1, joint: fine ? 0.02 : 0, color: (i, j) => b.jit((i + j) % 2 ? S.travertine : [1.0, 0.9, 0.68], 0.04) }), e = D.Z + 0.04
  slabs(-D.half, D.half, -e, e, 5, 5); for (const s of LEFT) { const o = (a, c) => (s > 0 ? [a, c] : [-c, -a]); slabs(...o(D.out0 - 2 * D.rs, D.out0), -e, e, 2, 5); slabs(...o(D.half, D.in1), -D.rc, D.rc, 2, 2) }
  // seven steps in each gap between the plinths, front and back
  const gap = D.cols[0] - D.base, a0 = D.cols[0] + D.base, a1 = D.cols[1] - D.base
  for (const f of LEFT) b.at(0, 0, 0, () => { for (const [x0, x1] of [[-gap, gap], [a0, a1], [-a1, -a0]]) {
    const n = D.steps - 1, z = (i) => e + (n - i) * D.tread
    if (!fine) for (let i = 0; i < 3; i++) { const q = (j) => [-F + (F * j) / 3, D.stairs + ((e - D.stairs) * j) / 3], [y, z] = q(i), [Y, Z] = q(i + 1); b.quad([x0, y, z], [x1, y, z], [x1, Y, Z], [x0, Y, Z], S.travertine, 0.72, 0.72, 1, 1) }
    else for (let i = 0; i <= n; i++) { const y = -F + i * D.step, c = b.jit(S.travertine, 0.05); b.quad([x0, y, z(i)], [x1, y, z(i)], [x1, y + D.step, z(i)], [x0, y + D.step, z(i)], c, 0.7, 0.7, 0.92, 0.92); if (i < n) b.quad([x0, y + D.step, z(i)], [x1, y + D.step, z(i)], [x1, y + D.step, z(i + 1)], [x0, y + D.step, z(i + 1)], c) }
    // the strip of floor before the piers
    if (x0 > 0 || x1 < 0) for (const [p, q] of x0 > 0 ? [[x0, D.in1], [D.out0, x1]] : [[x0, -D.out0], [-D.in1, x1]]) b.quad([p, 0, e], [q, 0, e], [q, 0, D.Z], [p, 0, D.Z], S.travertine)
    else for (const [p, q] of [[x0, -D.half], [D.half, x1]]) b.quad([p, 0, e], [q, 0, e], [q, 0, D.Z], [p, 0, D.Z], S.travertine)
  } }, f > 0 ? 0 : pi)
}
// A round vault with sunk squares: ribs on the curve, slanted sides, a painted back, a gilt rosette.
function coffered(b, cx, r, spring, z, nu, nv, deep, back) {
  const L = b.level, U = pi * r, m = (u, v, h) => { const p = K.barrel(r, spring)(u, v, h); return [p[0] + cx, p[1], p[2]] }, du = U / nu, dv = (2 * z) / nv, g = min(du, dv) * 0.15
  if (L < 2) { for (let i = 0; i < nu; i++) { const u = -U / 2 + i * du; pane(b, m, u, u + du, -z, z, 0, dim(TRIM, 0.78)); if (L) for (let j = 0; j < nv; j++) pane(b, m, u + du * 0.27, u + du * 0.73, -z + (j + 0.27) * dv, -z + (j + 0.73) * dv, r > 2 ? 0.07 : 0.06, back) } return }
  if (!deep) { // the small vaults: painted squares, a shade behind each
    for (let i = 0; i < nu; i++) { const u = -U / 2 + i * du; pane(b, m, u, u + du, -z, z, 0, TRIM); for (let j = 0; j < nv; j++) { const p = u + du / 2, t = -z + (j + 0.5) * dv, sq = (k, h, c, s = 1) => b.quad(m(p - k * du, t - k * dv, h), m(p + k * du, t - k * dv, h), m(p + k * du, t + k * dv, h), m(p - k * du, t + k * dv, h), c, s, 1, 1, s); sq(0.36, 0.04, back, 0.6); const w = 0.11, y = 0.075; b.quad(m(p + w, t, y), m(p, t + w, y), m(p - w, t, y), m(p, t - w, y), S.gilt, 1, 0.72, 1, 0.72) } }
    return
  }
  for (let i = 0; i < nu; i++) {
    const u0 = -U / 2 + i * du, u1 = u0 + du
    pane(b, m, u0, u0 + g, -z, z, 0, TRIM); pane(b, m, u1 - g, u1, -z, z, 0, TRIM)
    for (let j = 0; j <= nv; j++) { const v = -z + j * dv; pane(b, m, u0 + g, u1 - g, max(-z, v - g), min(z, v + g), 0, TRIM) }
    for (let j = 0; j < nv; j++) {
      const v0 = -z + j * dv + g, v1 = v0 + dv - 2 * g, k = 0.1, a = [[u0 + g, v0], [u1 - g, v0], [u1 - g, v1], [u0 + g, v1]].map((p) => m(p[0], p[1], 0)), o = m((u0 + u1) / 2, (v0 + v1) / 2, -deep * 2.2)
      for (let q = 0; q < 4; q++) b.tri(a[q], a[(q + 1) % 4], o, TRIM, 0.9, 0.9, 0.35)
      b.quad(m(u0 + g + k, v0 + k, -deep * 0.5), m(u1 - g - k, v0 + k, -deep * 0.5), m(u1 - g - k, v1 - k, -deep * 0.5), m(u0 + g + k, v1 - k, -deep * 0.5), back)
      const p = (u0 + u1) / 2, t = (v0 + v1) / 2, w = g * 1.05; b.quad(m(p + w, t, -deep * 0.5 + 0.05), m(p, t + w, -deep * 0.5 + 0.05), m(p - w, t, -deep * 0.5 + 0.05), m(p, t - w, -deep * 0.5 + 0.05), S.gilt, 1, 0.72, 1, 0.72)
    }
  }
}
// Tall plinths and the free columns on them.
function columns(b) {
  const L = b.level, w = D.die, zf = D.colZ + w - D.Z, o = D.base - w
  for (const e of LEFT) for (const x of COLS) b.at(x * e, 0, e * D.Z, () => {
    const wrap = (profile, colors) => b.frame(profile, -w, w, 0.6, zf, colors, 99, 'flr')
    if (L === 1) wrap([[o, -F], [o, D.foot], [0, D.dieLow], [0, D.dieTop], [0.33, D.plinth - 0.14], [0.33, D.plinth]], [TRIM, WARM, MARBLE, WARM, PALE])
    else {
      wrap([[o, -F], [o, 0.42], [o - 0.04, 0.42], [o - 0.04, D.foot, 0.95], [o - 0.13, D.foot + 0.12, 0.75], [0.06, D.dieLow - 0.12], [0, D.dieLow], [0, D.dieTop], [0.12, D.dieTop + 0.12, 0.75], [0.33, D.plinth - 0.17], [0.33, D.plinth]], [TRIM, PALE, TRIM, WARM, PALE, WARM, MARBLE, WARM, TRIM, PALE])
    }
    const t = 0.33; b.quad([-w - t, D.plinth, zf + t], [w + t, D.plinth, zf + t], [w + t, D.plinth, 0], [-w - t, D.plinth, 0], TRIM)
    b.at(0, D.plinth, D.colZ - D.Z, () => {
      b.box(0, 0, 0, 1.24, D.block - D.plinth, 1.24, PALE, 'fblr')
      b.at(0, D.block - D.plinth, 0, () => K.column(b, { h: D.order - D.block, r: D.colR, base: 0.47, cap: 0.99, shaft: SHAFT, white: PALE, style: 'composite', sides: 7 }))
    })
  }, e > 0 ? 0 : pi)
}
// A low bronze railing with crossed bars on the edge of the main cornice.
function railing(b) {
  const L = b.level, o = 0.8, y = D.attic, h = 0.72, plan = stepped(D.X + o, D.Z + o, D.colZ + 0.4 + o, COLS, 0.4 + o), g = dim(GOLD, 0.85)
  plan.forEach((p, i) => {
    const q = plan[(i + 1) % plan.length], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), m = faceTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(-dz, dx)), n = max(1, round(l / (L === 2 ? 1.05 : 2.2))), t = L === 2 ? 0.024 : 0.03
    const draw = () => {
      pane(b, m, -l / 2, l / 2, y + h - (L === 2 ? 0.07 : 0.13), y + h, 0, g); if (L === 2) pane(b, m, -l / 2, l / 2, y + 0.06, y + 0.11, 0, g)
      if (L < 2) for (let k = 0; k < n; k++) pane(b, m, (k / n - 0.5) * l, (k / n - 0.5) * l + 0.1, y, y + h, 0, g)
      else for (let k = 0; k < n; k++) { const a = (k / n - 0.5) * l, c = ((k + 1) / n - 0.5) * l, lo = y + 0.08, hi = y + h - 0.05; b.quad(m(a, lo, 0), m(a + 2 * t, lo, 0), m(c, hi, 0), m(c - 2 * t, hi, 0), g); b.quad(m(c - 2 * t, lo, 0), m(c, lo, 0), m(a + 2 * t, hi, 0), m(a, hi, 0), g); if (L === 2) pane(b, m, a - 0.03, a + 0.03, y, y + h + 0.05, 0.012, g) }
    }
    if (L === 2) b.both(draw); else draw()
  })
}
// Captured arms on a pole, 1 high: a breastplate with its skirt, a helmet, two shields.
function trophy(b, d = 0.16) {
  const L = b.level
  if (L === 2) b.limb([0, 0, d * 0.4], [0, 0.4, d * 0.5], 0.025, 0.025, dim(GOLD, 0.6), 3, false)
  swell(b, [[0, 0.3, 0.15, d * 0.9], [0, 0.42, 0.1, d]], dim(GOLD, 0.7), { n: 4, folds: 0.7 }); swell(b, [[0, 0.41, 0.1, d], [0, 0.62, 0.14, d * 1.15], [0, 0.7, 0.05, d * 0.8]], GOLD, { n: 4 }); swell(b, [[0, 0.74, 0.07, d], [0, 0.83, 0.075, d], [0, 0.93, 0.015, d * 0.7]], GOLD, { n: 4 })
  if (L === 2) for (const s of LEFT) { const n = 6, P = (i, k, z) => [s * 0.19 + cos((i * tau) / n) * 0.085 * k, 0.5 + sin((i * tau) / n) * 0.17 * k, z]; for (let i = 0; i < n; i++) b.tri(P(i, 1, d * 0.6), P(i + 1, 1, d * 0.6), P(0, 0, d * 0.95), i % 2 ? GOLD : dim(GOLD, 0.8)) }
}
function beams(b) {
  const L = b.level, a = D.order, f = D.frieze, c = D.cornice, t = D.attic, k = 0.95
  around(b, BEAM, L === 2 ? [[0, a, 0.8], [0.02, a + 0.25], [0.06, a + 0.25, 0.8], [0.06, a + 0.5], [0.14, f], [0.01, f + 0.02, 0.85], [0.01, c, 0.9], [0.14, c + 0.12]] : [[0, a, 0.8], [0.04, a + 0.5], [0.13, f], [0.01, f, 0.85], [0.01, c], [0.14, c + 0.12]], L === 2 ? [PALE, WARM, PALE, S.gilt, TRIM, GROUND, S.gilt] : [PALE, TRIM, TRIM, GROUND, TRIM])
  around(b, BEAM, L === 2 ? [[0.14, c + 0.12, 0.7], [0.2, c + 0.34, 0.7], [0.66, c + 0.45, 0.65], [0.66, c + 0.64], [k, t - 0.07], [k, t]] : [[0.14, c + 0.12, 0.7], [0.3, c + 0.4, 0.6], [0.66, c + 0.45, 0.65], [k, t]], L === 2 ? [TRIM, WARM, PALE, TRIM, PALE] : [WARM, WARM, PALE])
  lid(b, BEAM, a, dim(PALE, 0.8), { down: true }); lid(b, BEAM, t, WARM, { o: k })
  if (L === 2) teeth(b, BEAM, c + 0.15, c + 0.33, 0.2, 0.34, 0.95)
}
// Square teeth under a cornice, on every straight length of a plan. Four triangles each.
function teeth(b, plan, y0, y1, in0, out, gap) {
  plan.forEach((p, i) => { const q = plan[(i + 1) % plan.length], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); if (l < 0.7) return; const m = faceTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(-dz, dx)), n = max(1, round((l + 0.2) / gap)); for (let k = 0; k < n; k++) { const u = ((k + 0.5) / n - 0.5) * (l + 0.2), w = gap * 0.28; pane(b, m, u - w, u + w, y0, y1, out, PALE); b.quad(m(u - w, y0, in0), m(u + w, y0, in0), m(u + w, y0, out), m(u - w, y0, out), dim(PALE, 0.55)) } })
}
const TEXT = ['IMP·CAES·LVCIO·SEPTIMIO·M·FIL·SEVERO·PIO·PERTINACI·AVG·PATRI·PATRIAE·PARTHICO·ARABICO·ET', 'PARTHICO·ADIABENICO·PONTIFIC·MAXIMO·TRIBVNIC·POTEST·XI·IMP·XI·COS·III·PROCOS·ET', 'IMP·CAES·M·AVRELIO·L·FIL·ANTONINO·AVG·PIO·FELICI·TRIBVNIC·POTEST·VI·COS·PROCOS', 'OPTIMIS·FORTISSIMISQVE·PRINCIPIBVS', 'OB·REM·PVBLICAM·RESTITVTAM·IMPERIVMQVE·POPVLI·ROMANI·PROPAGATVM', 'INSIGNIBVS·VIRTVTIBVS·EORVM·DOMI·FORISQVE·S·P·Q·R']
// Where the pins of the first letters sat: a few points in each letter, in units of its height.
const PINS = { E: [0.8, 0.08, 0.1, 0.08, 0.9, 0.45, 0.94, 0.45, 0.06], T: [0.8, 0.35, 0.08, 0.35, 0.6, 0.08, 0.94, 0.62, 0.94], P: [0.7, 0.08, 0.08, 0.08, 0.9, 0.46, 0.75], S: [0.7, 0.12, 0.1, 0.44, 0.28, 0.14, 0.72, 0.44, 0.9], I: [0.3, 0.09, 0.1, 0.09, 0.9], L: [0.6, 0.08, 0.08, 0.08, 0.92, 0.46, 0.06], M: [1.05, 0.08, 0.06, 0.16, 0.92, 0.48, 0.1, 0.8, 0.92, 0.88, 0.06], O: [1, 0.46, 0.04, 0.1, 0.5, 0.82, 0.5, 0.46, 0.96], G: [0.95, 0.3, 0.92, 0.1, 0.5, 0.3, 0.08, 0.74, 0.4], A: [0.9, 0.06, 0.06, 0.4, 0.94, 0.74, 0.06], N: [0.9, 0.08, 0.08, 0.08, 0.92, 0.72, 0.08, 0.72, 0.92], B: [0.7, 0.08, 0.08, 0.08, 0.92, 0.5, 0.28], C: [0.9, 0.72, 0.86, 0.1, 0.5, 0.72, 0.14], R: [0.75, 0.08, 0.08, 0.08, 0.92, 0.46, 0.74, 0.6, 0.06], '·': [0.45] }
function attic(b) {
  const L = b.level, fine = L === 2, t = D.attic, d = D.field, e = D.eaves, T = D.lid
  around(b, ATTIC, fine ? [[0.22, t], [0.22, t + 0.86], [0.3, t + 0.9], [0.3, t + 1.12], [0.1, t + 1.32, 0.8], [0, d, 0.85], [0, e, 0.9], [0.1, e + 0.22, 0.7], [0.34, e + 0.27, 0.65], [0.34, e + 0.4], [0.5, T]] : [[0.22, t], [0.28, t + 1.12], [0, d, 0.85], [0, e, 0.9], [0.12, e + 0.22, 0.7], [0.36, e + 0.27, 0.7], [0.5, T]], fine ? [MARBLE, PALE, PALE, WARM, TRIM, MARBLE, WARM, WARM, PALE, TRIM] : [MARBLE, WARM, MARBLE, WARM, WARM, PALE], { step: 99 })
  lid(b, ATTIC, T, WARM, { o: 0.5 }); around(b, ATTIC, [[-0.02, T], [-0.02, D.top]], MARBLE); lid(b, ATTIC, D.top, TRIM, { o: -0.02 })
  if (fine) teeth(b, ATTIC, e + 0.07, e + 0.21, 0.1, 0.2, 1.05)
  const x = 9.62, y0 = d + 0.08, y1 = e - 0.04, high = 0.315, row = (y1 - y0 - 0.34) / 6, foot = (i) => y1 - 0.15 - row * (i + 1) + (row - high) * 0.62
  both((m, front) => {
    const A = (u, v, h) => m(u, v, h + D.Z)
    if (L) for (const s of LEFT) K.framed(b, (u, v, h) => A(u, v, h + 0.7), s * D.cols[1] - 0.44 + 0.06, s * D.cols[1] + 0.44 - 0.06, d + 0.1, e - 0.1, PALE, dim(PALE, 0.86), { t: 0.09, h: 0.035 })
    if (L) for (const s of LEFT) on(b, A, s * D.cols[1], d + 0.16, 0.735, () => b.at(0, 0, 0, () => trophy(b), 0, [1.45, 2.65, 1.2]))
    // the field: raised, with the cut-back part left at the old wall's depth
    const E = foot(3) - 0.075, G = foot(2) - 0.05, cut4 = [-5.3, 5.3, E, E + row], cutP = [8.42, 9.28, G, G + row], up = 0.07, low = 0.035
    if (!L) pane(b, A, -x, x, y0, y1, 0.06, PALE)
    else {
      pane(b, A, -x, x, y0, y0 + 0.12, up + 0.04, S.gilt); pane(b, A, -x, x, y1 - 0.12, y1, up + 0.04, S.gilt); for (const s of LEFT) pane(b, A, s > 0 ? x - 0.12 : -x, s > 0 ? x : -x + 0.12, y0 + 0.12, y1 - 0.12, up + 0.04, S.gilt)
      skin(b, A, -x + 0.12, x - 0.12, y0 + 0.12, y1 - 0.12, PALE, { holes: [cut4, cutP], du: 99, dv: 99, h: up, vary: 0 })
      const box = [[-x, y0], [x, y0], [x, y1], [-x, y1]]; for (let i = 0; i < 4; i++) { const p = box[i], q = box[(i + 1) % 4]; b.quad(A(p[0], p[1], 0), A(q[0], q[1], 0), A(q[0], q[1], up + 0.04), A(p[0], p[1], up + 0.04), TRIM) }
      for (const [u0, u1, v0, v1] of [cut4, cutP]) {
        skin(b, A, u0, u1, v0, v1, (j, i) => ((i * 7 + j * 5) % 3 ? 0xe6dfd2 : 0xd6cec0), { du: fine ? 0.62 : 99, dv: fine ? 0.21 : 99, h: low, vary: fine ? 0.13 : 0 })
        const c = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; if (fine) for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; b.quad(A(p[0], p[1], up), A(q[0], q[1], up), A(q[0], q[1], low), A(p[0], p[1], low), dim(PALE, i ? 0.6 : 0.95)) }
      }
    }
    const ink = [0.5, 0.2, 0.025], write = (text, u, i, wide, h) => (fine ? cut : K.letters)(b, A, text, u, foot(i), high, wide, { h: fine ? h + 0.04 : h, out: 0, thick: 0.17, color: ink })
    const at = (i) => (i === 3 ? low : up)
    TEXT.forEach((text, i) => write(text, i === 2 ? -0.5 : 0, i, [18.5, 17.9, 17.55, 8.9, 16.9, 15.2][i], at(i)))
    if (L) write('P·P', 8.86, 2, 0.6, low)
    if (fine) for (const [i, text, wide, u, marks] of [[1, TEXT[1], 17.9, 0, ['XI·IMP', 'XI·COS', 'III']], [2, TEXT[2], 17.55, -0.5, ['VI·COS']]]) for (const k of marks) { // lines over the numbers
      const L2 = [...text].map((c) => GLYPHS[c][0] * high), gap = (wide - L2.reduce((s, l) => s + l, 0)) / (L2.length - 1), n = text.lastIndexOf(k), q = u - wide / 2 + L2.slice(0, n).reduce((s, l) => s + l + gap, 0), m = k.split('·')[0].length, e = q + L2.slice(n, n + m).reduce((s, l) => s + l + gap, -gap)
      pane(b, A, q - 0.02, e + 0.02, foot(i) + high + 0.022, foot(i) + high + 0.058, up + 0.04, ink)
    }
    const taken = strokesOf(TEXT[3], 0, foot(3), high, 8.9), pin = (u, v) => { if (taken.every(([p, q, r, s]) => { const l = (r - p) ** 2 + (s - q) ** 2, k = max(0, min(1, ((u - p) * (r - p) + (v - q) * (s - q)) / l)); return Math.hypot(u - p - k * (r - p), v - q - k * (s - q)) > 0.058 })) hole(b, A, u, v, low + 0.025) }
    if (fine && front > 0) { // the pin holes of ET·P·SEPTIMIO·GETAE·NOBILISSIMO·CAESARI
      let u = -5.12; for (const c of 'P·SEPTIMIO·GETAE·NOBILISSIMO·CAESARI') { const [w, ...p] = PINS[c]; for (let k = 0; k < p.length; k += 2) pin(u + p[k] * 0.3, foot(3) + p[k + 1] * 0.32); u += w * 0.3 + 0.05 }
      u = 8.5; for (const c of 'ET') { const [w, ...p] = PINS[c]; for (let k = 0; k < p.length; k += 2) hole(b, A, u + p[k] * 0.335, foot(2) - 0.01 + p[k + 1] * 0.335, low + 0.025); u += w * 0.335 + 0.1 }
    }
  })
}
// Flat letters with few strokes, for so long a text: two triangles a stroke. Units of the letter's height, like the kit's.
const O6 = [[0.3, 0.97, 0.62, 0.97], [0.62, 0.97, 0.86, 0.5], [0.86, 0.5, 0.62, 0.03], [0.62, 0.03, 0.3, 0.03], [0.3, 0.03, 0.06, 0.5], [0.06, 0.5, 0.3, 0.97]], ST = [0.08, 0, 0.08, 1]
const GLYPHS = {
  A: [0.8, [[0.04, 0, 0.4, 1], [0.4, 1, 0.76, 0], [0.2, 0.34, 0.6, 0.34]]], B: [0.62, [ST, [0.08, 0.96, 0.38, 0.94], [0.38, 0.96, 0.48, 0.74], [0.48, 0.74, 0.36, 0.54], [0.08, 0.53, 0.38, 0.53], [0.38, 0.55, 0.56, 0.28], [0.56, 0.3, 0.38, 0.03], [0.08, 0.04, 0.4, 0.04]]], C: [0.8, [[0.76, 0.82, 0.5, 0.97], [0.52, 0.97, 0.2, 0.86], [0.22, 0.88, 0.06, 0.5], [0.06, 0.5, 0.22, 0.12], [0.2, 0.14, 0.52, 0.03], [0.5, 0.03, 0.76, 0.18]]],
  D: [0.8, [ST, [0.08, 0.96, 0.42, 0.96], [0.4, 0.97, 0.72, 0.5], [0.72, 0.5, 0.4, 0.03], [0.08, 0.04, 0.42, 0.04]]], E: [0.54, [ST, [0.08, 0.96, 0.5, 0.96], [0.08, 0.52, 0.44, 0.52], [0.08, 0.04, 0.52, 0.04]]], F: [0.54, [ST, [0.08, 0.96, 0.5, 0.96], [0.08, 0.52, 0.44, 0.52]]],
  G: [0.84, [[0.76, 0.82, 0.5, 0.97], [0.52, 0.97, 0.2, 0.86], [0.22, 0.88, 0.06, 0.5], [0.06, 0.5, 0.22, 0.12], [0.2, 0.14, 0.52, 0.03], [0.5, 0.03, 0.76, 0.12], [0.75, 0.06, 0.75, 0.46]]], H: [0.8, [ST, [0.72, 0, 0.72, 1], [0.08, 0.52, 0.72, 0.52]]], I: [0.18, [[0.09, 0, 0.09, 1]]], L: [0.54, [ST, [0.08, 0.04, 0.5, 0.04]]],
  M: [0.96, [[0.08, 0, 0.14, 1], [0.14, 1, 0.48, 0.06], [0.48, 0.06, 0.82, 1], [0.82, 1, 0.88, 0]]], N: [0.8, [ST, [0.08, 1, 0.72, 0], [0.72, 0, 0.72, 1]]], O: [0.92, O6], P: [0.58, [ST, [0.08, 0.96, 0.38, 0.95], [0.36, 0.97, 0.52, 0.72], [0.52, 0.74, 0.36, 0.48], [0.08, 0.49, 0.38, 0.49]]], Q: [0.92, [...O6, [0.5, 0.12, 0.94, -0.14]]],
  R: [0.66, [ST, [0.08, 0.96, 0.38, 0.95], [0.36, 0.97, 0.52, 0.74], [0.52, 0.76, 0.36, 0.5], [0.08, 0.51, 0.38, 0.51], [0.28, 0.52, 0.62, 0]]], S: [0.56, [[0.49, 0.86, 0.26, 0.97], [0.3, 0.98, 0.09, 0.72], [0.08, 0.76, 0.48, 0.28], [0.48, 0.32, 0.27, 0.02], [0.31, 0.03, 0.06, 0.15]]], T: [0.7, [[0.35, 0, 0.35, 0.96], [0.02, 0.96, 0.68, 0.96]]],
  V: [0.8, [[0.04, 1, 0.4, 0], [0.4, 0, 0.76, 1]]], X: [0.76, [[0.06, 0, 0.7, 1], [0.06, 1, 0.7, 0]]], '·': [0.2, [[0.1, 0.42, 0.1, 0.58]]],
}
function strokesOf(text, u, v, high, wide) { const L = [...text].map((c) => GLYPHS[c]), gap = (wide - L.reduce((s, l) => s + l[0], 0) * high) / (L.length - 1), out = []; let x = u - wide / 2; for (const [w, s] of L) { for (const [p, q, r, z] of s) out.push([x + p * high, v + q * high, x + r * high, v + z * high]); x += w * high + gap } return out }
function cut(b, map, text, u, v, high, wide, { h, thick, color }) {
  const L = [...text].map((c) => GLYPHS[c]), gap = (wide - L.reduce((s, l) => s + l[0], 0) * high) / max(1, L.length - 1); let x = u - wide / 2
  for (const [w, strokes] of L) { for (const [p, q, r, s] of strokes) { const l = Math.hypot(r - p, s - q), t = thick * high / 2, X = (-(s - q) / l) * t, Y = ((r - p) / l) * t, P = (a, c, k) => map(x + a * high + X * k, v + c * high + Y * k, h); b.quad(P(p, q, -1), P(r, s, -1), P(r, s, 1), P(p, q, 1), color) } x += w * high + gap }
}
const hole = (b, m, u, v, h) => { const w = 0.027; b.tri(m(u + w, v - w * 0.6, h), m(u, v + w * 1.1, h), m(u - w, v - w * 0.6, h), 0x3a1c14) }

// ---------------------------------------------------------------------------------------------- bronzes on top
function horse(b, i, rider = false) { // 1 high at the shoulder, looking +z
  const g = GOLD, d = dim(g, 0.7), L = b.level
  if (L < 2) { b.limb([0, 0.82, -0.5], [0, 0.86, 0.44], 0.21, 0.2, g, L ? 4 : 3, L > 0); b.limb([0, 0.9, 0.34], [0, 1.44, 0.66], 0.2, 0.1, g, L ? 4 : 3, L > 0); if (L) b.limb([0, 1.42, 0.54], [0, 1.16, 0.9], 0.11, 0.05, g, 3); b.both(() => { for (const z of [-0.42, 0.36]) for (const s of L ? LEFT : [z > 0 ? 1 : -1]) b.tri([s * 0.18, 0.8, z], [s * 0.02, 0.8, z], [s * 0.1, 0, z], d) }); return }
  b.at(0, 0.8, 0, () => b.lathe([[0, -0.62], [0.2, -0.5], [0.21, 0], [0.225, 0.34], [0.13, 0.54]], 5, g), 0, 1, pi / 2)
  b.limb([0, 0.86, 0.36], [0, 1.4, 0.62], 0.19, 0.095, g, 5, false); b.limb([0, 1.44, 0.55], [0, 1.1, 0.92], 0.1, 0.055, g, 4)
  b.both(() => { b.quad([0, 0.98, 0.2], [0, 1.0, 0.4], [0, 1.48, 0.62], [0, 1.53, 0.46], d); b.quad([-0.05, 0.92, -0.58], [0.05, 0.92, -0.58], [0.08, 0.3, -0.8], [-0.08, 0.3, -0.8], d) })
  for (const s of LEFT) {
    b.both(() => b.tri([s * 0.02, 1.43, 0.56], [s * 0.085, 1.43, 0.56], [s * 0.06, 1.6, 0.57], d))
    const up = (s > 0) === !(i % 2), k = up ? [s * 0.12, 0.54, 0.68] : [s * 0.11, 0.36, 0.42]
    b.limb([s * 0.11, 0.78, 0.4], k, 0.09, 0.05, g, 3, false); b.limb(k, up ? [s * 0.12, 0.24, 0.55] : [s * 0.11, 0, 0.44], 0.05, 0.05, d, 3, false)
    b.limb([s * 0.12, 0.8, -0.42], [s * 0.12, 0.42, -0.52], 0.12, 0.052, g, 3, false); b.limb([s * 0.12, 0.42, -0.52], [s * 0.12, 0, up ? -0.4 : -0.56], 0.05, 0.055, d, 3, false)
  }
}
function bronzes(b) {
  const L = b.level, g = GOLD, d = dim(g, 0.7), y = D.top, k = 1.5
  b.at(0, y, 0, () => {
    b.box(0, 0, 0.45, 7.4, 0.45, 5.6, TRIM, 'fblrt'); b.box(0, 0.45, -0.95, 2.6, 1.3, 2.5, TRIM, L ? 'fblr' : 'fblrt'); if (L) b.box(0, 1.6, -0.95, 2.76, 0.16, 2.66, PALE, 'fblrtd') // the car stands a step higher, so that the emperor shows from the square
    b.at(0, 0.45, 0, () => {
      for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 1.12; b.at(x, 0, 1.8 + (i === 2 || i === 3 ? 0.35 : i % 5 ? 0.15 : 0), () => horse(b, i), x * 0.045, k) }
      b.at(0, 1.31, -0.45, () => { // the car, with the emperor
        const n = L === 2 ? 8 : 4
        if (!L) b.box(0, 0.4, 0, 1.5, 1.05, 0.9, d, 'fblr')
        else {
          b.box(0, 0.55, 0, 1.4, 0.12, 0.95, d, 'fblrtd')
          for (let i = 0; i < n; i++) { const a = -1.9 + (3.8 * i) / n, c = a + 3.8 / n, h = (t) => 0.75 + 0.3 * cos(t); b.both(() => b.quad([sin(a) * 0.68, 0.62, cos(a) * 0.46], [sin(c) * 0.68, 0.62, cos(c) * 0.46], [sin(c) * 0.76, 0.62 + h(c), cos(c) * 0.52], [sin(a) * 0.76, 0.62 + h(a), cos(a) * 0.52], i % 2 ? g : d)) }
          for (const s of LEFT) b.at(s * 0.84, 0.6, 0, () => { const N = L === 2 ? 10 : 6; b.both(() => { b.lathe([[0.45, 0.05], [0.45, -0.04], [0.6, -0.04], [0.6, 0.05]], N, g); for (let i = 0; i < (L === 2 ? 4 : 2); i++) b.box(0, -0.02, 0, 0.08, 0.04, 1, d, 'td', (i * pi) / 4) }) }, 0, 1, 0, pi / 2)
          b.box(0, 0.6, 1, 0.1, 0.1, 1.3, d, 'flrtd')
        }
        b.at(0, L ? 0.66 : 1.1, -0.05, () => statue(b, 'toga'), 0, 3.3)
      })
    })
    // riders at the two ends; Caracalla on foot at one side of the car, and at the other the bare base where Geta stood
    for (const s of LEFT) {
      if (L) b.box(s * 9.3, 0, 0.35, 1.7, 0.32, 3.9, TRIM, 'fblrt')
      b.at(s * 9.3, L ? 0.32 : 0, 0.35, () => { horse(b, s > 0 ? 1 : 2, true); if (!L) b.lathe([[0.2, 0.9], [0, 1.95]], 3, g); else { b.at(0, 0.46, -0.06, () => statue(b, 'rider'), 0, 1.12) } }, s * 0.12, 1.6)
      b.box(s * 5.6, 0, 2.7, 1.45, L ? 0.86 : 1, 1.45, TRIM, L ? 'fblr' : 'fblrt'); if (L) b.box(s * 5.6, 0.86, 2.7, 1.6, 0.14, 1.6, PALE, 'fblrtd')
      if (s < 0) b.at(s * 5.6, 1, 2.7, () => statue(b, 'general'), 0, 2.75)
      else if (L === 2) for (const q of LEFT) { b.at(s * 5.6 + q * 0.26, 1, 2.95 + q * 0.12, () => { b.box(0, 0, 0, 0.28, 0.14, 0.62, d, 'fblrt'); b.limb([0, 0.1, -0.14], [q * 0.02, 0.44 + 0.1 * q, -0.14], 0.13, 0.11, d, 5) }) } // two broken feet
    }
  })
}
function statue(b, what) { // 1 tall, bronze
  const L = b.level, g = GOLD, d = dim(g, 0.7), f = 0.8
  if (!L) return b.lathe([[0.16, 0], [0.17, 0.78], [0, 1]], 3, g)
  if (L === 1 && what === 'rider') return b.lathe([[0.2, 0.34], [0.16, 0.76], [0.05, 0.85], [0.07, 0.92], [0, 1]], 5, g)
  if (what === 'rider') {
    b.at(0, 0, 0, () => { b.lathe([[0.15, 0.36, 0.7], [0.13, 0.52], [0.16, 0.72], [0.05, 0.85]], L === 2 ? 6 : 4, g) }, 0, [1, 1, 0.75])
    for (const s of LEFT) { b.limb([s * 0.12, 0.46, 0.02], [s * 0.235, 0.26, 0.17], 0.08, 0.055, d, 4, false); b.limb([s * 0.235, 0.26, 0.17], [s * 0.235, 0.02, 0.08], 0.05, 0.035, g, 4); b.limb([s * 0.235, 0.02, 0.05], [s * 0.245, -0.01, 0.2], 0.04, 0.025, d, 3); b.limb([s * 0.15, 0.76, 0], s < 0 ? [-0.24, 0.72, 0.12] : [0.2, 0.62, 0.12], 0.045, 0.035, g, 3, false); b.limb(s < 0 ? [-0.24, 0.72, 0.12] : [0.2, 0.62, 0.12], s < 0 ? [-0.27, 0.95, 0.18] : [0.05, 0.56, 0.24], 0.034, 0.03, g, 3) }
    if (L === 2) b.both(() => b.quad([-0.15, 0.8, -0.06], [0.15, 0.8, -0.06], [0.2, 0.36, -0.26], [-0.2, 0.36, -0.26], d))
    b.limb([0, 0.82, 0], [0, 0.9, 0], 0.04, 0.04, g, 3, false); b.blob(0, 0.95, 0.01, 0.058, 0.07, 0.066, g, 5); b.at(0, 0.97, 0, () => b.lathe([[0.072, -0.01], [0, 0.1]], 6, d)); return
  }
  if (L === 1) return b.lathe([[0.15, 0], [0.13, 0.5], [0.17, 0.75], [0.05, 0.85], [0.07, 0.92], [0, 1]], 5, [d, g])
  K.figure(b, what, { stone: g, robe: g, cloak: d, metal: g, leather: d, fine: f, spear: what === 'general' })
  if (L === 2 && what === 'toga') { b.at(0, 0.985, 0, () => b.lathe([[0.072, -0.02], [0.074, 0.02]], 8, d)); b.at(0, 0.89, 0.03, () => b.lathe([[0.01, -0.05], [0.045, -0.01], [0.05, 0.035]], 5, d, -1.4, 1.4)); b.limb([-0.25, 0.4, 0.18], [-0.25, 1.04, 0.18], 0.012, 0.012, g, 3) }
}

// ---------------------------------------------------------------------------------------------- the whole seen from far off
function afar(b) {
  const box = (x0, x1, y0, y1, z, c, f = 'fblr') => b.box((x0 + x1) / 2, y0, 0, x1 - x0, y1 - y0, 2 * z, c, f), O = D.order, o = (s, a, c) => (s > 0 ? [a, c] : [-c, -a])
  for (const s of LEFT) { box(...o(s, D.half, D.in1), -F, O, D.Z - 0.05, dim(MARBLE, 0.82), 'lr'); box(...o(s, D.out0, D.X), -F, O, D.Z, MARBLE, 'lr') }
  both((m) => {
    const w = (u, v, h) => m(u, v, h + D.Z)
    for (const s of LEFT) {
      pane(b, w, ...o(s, D.out0, D.X), -F, D.springS, 0, MARBLE); pane(b, w, ...o(s, D.cols[1], D.X), D.springS, O, 0, MARBLE); pane(b, w, ...o(s, D.half, D.in1), -F, D.springS, 0, MARBLE); pane(b, w, ...o(s, D.half, D.cols[0]), D.springS, D.spring, 0, MARBLE)
      head(b, (u, v, h) => w(u + s * D.side, v, h), D.rs, D.springS, 2.79, D.band, GROUND, 5)
      pane(b, w, ...o(s, D.cols[0], D.cols[1]), D.band, O, 0.02, GROUND)
      for (const [x0, x1] of [[D.cols[0] - D.base, D.cols[0] + D.base], [D.cols[1] - D.base, D.cols[1] + D.base]]) { const [p, r] = o(s, x0, x1), z = D.colZ + D.die - D.Z; pane(b, w, p, r, -F, D.foot, z + 0.39, TRIM); pane(b, w, p + 0.3, r - 0.3, D.foot, D.plinth, z, MARBLE); pane(b, w, p + 0.42, r - 0.42, D.dieLow, D.dieTop, z + 0.05, GROUND); for (const e of LEFT) { const x = e > 0 ? r : p, f = [w(x, -F, z + 0.39), w(x, -F, 0), w(x, D.foot, 0), w(x, D.foot, z + 0.39)], g = [w(x - e * 0.3, D.foot, z), w(x - e * 0.3, D.foot, 0), w(x - e * 0.3, D.plinth, 0), w(x - e * 0.3, D.plinth, z)]; b.quad(...(e > 0 ? f : f.reverse()), TRIM); b.quad(...(e > 0 ? g : g.reverse()), MARBLE) } }
    }
    head(b, w, D.r, D.spring, D.cols[0], O, GROUND, 5); rim(b, w, D.r, D.spring, D.ring, 0.08, 5); for (const s of LEFT) b.both(() => b.quad(w(s * 2.4, D.spring + 3.7, 0.1), w(s * 3.5, D.spring + 3.35, 0.1), w(s * 4.05, D.spring + 3.95, 0.1), w(s * 3.4, D.spring + 4.45, 0.1), S.gilt))
    for (const x of COLS) on(b, w, x, D.plinth, D.colZ - D.Z, () => b.lathe([[0.55, 0], [0.42, 7.8], [0.8, 8.8]], 3, [SHAFT, PALE]))
    b.quad(w(-3.6, -F, 2.04), w(3.6, -F, 2.04), w(3.4, 0, 0), w(-3.4, 0, 0), S.travertine); for (const s of LEFT) { const [p, r] = o(s, D.in1 - 0.2, D.out0 + 0.2); b.quad(w(p, -F, 2.04), w(r, -F, 2.04), w(r, 0, 0), w(p, 0, 0), S.travertine) }
  })
  const vault = (cx, r, y, n) => { for (let i = 0; i < n; i++) { const a = (i * pi) / n, c = a + pi / n, P = (t, z) => [cx + cos(t) * r, y + sin(t) * r, z]; b.quad(P(a, D.Z), P(c, D.Z), P(c, -D.Z), P(a, -D.Z), dim(WARM, 0.5)) } }
  vault(0, D.r, D.spring, 5); for (const s of LEFT) vault(s * D.side, D.rs, D.springS, 5)
  b.quad([-D.X, 0, D.Z], [D.X, 0, D.Z], [D.X, 0, -D.Z], [-D.X, 0, -D.Z], S.travertine)
  around(b, BEAM, [[0, O, 0.8], [0.1, D.frieze], [0.1, D.cornice], [0.95, D.attic]], [TRIM, GROUND, WARM]); lid(b, rect(-D.X, D.X, -D.Z, D.Z), O, dim(TRIM, 0.6), { down: true }); lid(b, BEAM, D.attic, WARM, { o: 0.95 })
}
function outside(b) {
  const L = b.level
  b.at(0, F, 0, () => {
    if (!L) { afar(b); around(b, ATTIC, [[0.2, D.attic], [0, D.field], [0, D.eaves], [0.5, D.lid]], [MARBLE, MARBLE, WARM]); lid(b, rect(-D.X, D.X, -D.Z, D.Z), D.lid, WARM, { o: 0.5 }); b.box(0, D.lid, 0, 2 * D.X, D.top - D.lid, 2 * D.Z, MARBLE, 'fblrt'); both((m) => { const A = (u, v, h) => m(u, v, h + D.Z); pane(b, A, -9.5, 9.5, D.field + 0.1, D.eaves - 0.1, 0.05, PALE); for (let i = 0; i < 6; i++) { const w = [9.2, 8.9, 9.2, 4.4, 8.4, 7.6][i], y = D.eaves - 0.62 - i * 0.44; pane(b, A, -w, w, y, y + 0.24, 0.1, mix([0.62, 0.3, 0.055], PALE, 0.4)) } }); bronzes(b); return }
    walls(b); ways(b); columns(b); beams(b); railing(b); attic(b); bronzes(b)
  })
  if (L === 2) for (const [x, y, z, a, p] of LAMPS) K.torch(b, x, y, z, a, { power: p, halo: 0.6 })
}

// ---------------------------------------------------------------------------------------------- reliefs
const LINEN = [1.12, 1.0, 0.76], CREAM = [1.06, 0.92, 0.68], RED = 0xc23a28, STEEL = [0.78, 0.82, 0.84], TEAL = 0x2f7f8c, OCHRE = 0xe0a03c, GREEN = 0x5f8a56, HAIR = [0x5a3420, 0x6b3f24, 0x3f2418]
// A man in relief walking to +x, 1 tall, feet at the origin, about 130 triangles. on: 'helmet', 'cap' (the soft cap and beard of the East), 'hair', 'wreath'. legs: colour of the trousers. arms: [[elbow, hand], ...], the near one first.
// kneel: down on one knee; shield: [x, y] of its middle; cloak: a colour hanging behind.
function man(b, { d = 0.2, cloth = LINEN, skin = FLESH, legs = skin, belt = C.wood, on: top = 'hair', cap = OCHRE, hair = HAIR[0], beard = false, step = 1, stride = 1, arms = [], cloak, long = false, kneel = false, shield, face = RED, sword, lean = 0, full = false, bend = false } = {}) {
  if (!arms.length) arms = shield ? [[[-0.1, 0.62, 1], [0.06, 0.55, 1.05]]] : long ? [[[-0.08, 0.6, 1.2], [0.1, 0.62, 1.25]]] : [[[-0.12, 0.6, 1.05], [-0.02, 0.46, 1.1]]]
  if (arms.length < 2) arms = [arms[0], bend ? [[0.2, 0.68, 0.8], [0.3, 0.62, 0.9]] : [[0.13, 0.6, 0.75], [0.16, 0.47, 0.8]]]
  const low = b.level < 2, F3 = full ? 4 : 3, dy = kneel ? -0.2 : 0, X = (y) => lean * max(0, y - 0.45)
  if (!b.level) { // from afar: body, head, and an arm if it reaches out
    b.quad([-0.14, dy, d], [0.15, dy, d], [0.11 + X(0.8), 0.82 + dy, d], [-0.11 + X(0.8), 0.82 + dy, d], cloth); b.quad([-0.05 + X(0.9), 0.82 + dy, d], [0.09 + X(0.9), 0.82 + dy, d], [0.08 + X(0.9), 1 + dy, d], [-0.04 + X(0.9), 1 + dy, d], top === 'helmet' ? S.gilt : top === 'cap' ? cap : hair)
    const [e, f] = arms[0], q = [f[0] + (f[0] - e[0]) * 0.4, f[1] + (f[1] - e[1]) * 0.4 + dy, d]; if (abs(f[0]) > 0.19 || f[1] > 0.9) b.both(() => b.tri([X(0.77), 0.8 + dy, d], [X(0.7), 0.68 + dy, d], q, cloth)); return
  }
  if (low) {
    b.quad([-0.13, (long ? 0 : 0.3) + dy, d * 0.8], [0.14, (long ? 0 : 0.3) + dy, d * 0.8], [0.12 + X(0.8), 0.82 + dy, d], [-0.1 + X(0.8), 0.82 + dy, d], cloth); b.quad([-0.045 + X(0.9), 0.82 + dy, d], [0.09 + X(0.9), 0.82 + dy, d], [0.08 + X(0.9), 1 + dy, d], [-0.05 + X(0.9), 1 + dy, d], top === 'helmet' ? S.gilt : top === 'cap' ? cap : mix(skin, hair, 0.4))
    if (!long && !kneel) for (const q of LEFT) b.tri([q * 0.17 - 0.03, 0, d * 0.5], [q * 0.17 + 0.05, 0, d * 0.5], [q * 0.04, 0.34, d * 0.7], legs)
    if (shield) b.quad(...[[1, 0], [0, 1.3], [-1, 0], [0, -1.3]].map(([p, q]) => [shield[0] + p * 0.15, shield[1] + dy + q * 0.15, d * 1.35]), face); return
  }
  if (cloak) { const h = long ? 0.1 : 0.26; b.tri([-0.25, h + dy, d * 0.22], [-0.02, h + 0.05 + dy, d * 0.5], [-0.08 + X(0.8), 0.81 + dy, d * 0.8], cloak, 0.7, 0.8, 1); b.tri([-0.25, h + dy, 0], [-0.25, h + dy, d * 0.22], [-0.08 + X(0.8), 0.81 + dy, d * 0.8], cloak, 0.55, 0.65, 0.85); b.tri([-0.25, h + dy, 0], [-0.08 + X(0.8), 0.81 + dy, d * 0.8], [-0.08 + X(0.8), 0.83 + dy, 0], cloak, 0.55, 0.85, 0.7); if (full) { b.quad([-0.13 + X(0.8), 0.72 + dy, d * 0.98], [0.02 + X(0.7), 0.68 + dy, d * 1.08], [0.12 + X(0.8), 0.79 + dy, d * 0.98], [-0.1 + X(0.8), 0.825 + dy, d * 0.96], cloak); b.quad([-0.1 + X(0.8), 0.825 + dy, d * 0.96], [0.12 + X(0.8), 0.79 + dy, d * 0.98], [0.07 + X(0.8), 0.85 + dy, d * 0.6], [-0.05 + X(0.8), 0.86 + dy, d * 0.6], cloak) } }
  if (kneel) { swell(b, [[-0.26, 0.03, 0.045, d * 0.6], [-0.02, 0.05, 0.06, d * 0.7], [0, 0.2, 0.08, d * 0.8]], legs, { n: 3 }); swell(b, [[0.2, 0, 0.04, d * 0.7], [0.2, 0.24, 0.06, d * 0.8], [0.02, 0.26, 0.08, d * 0.85]], legs, { n: 3 }) }
  else if (!long) for (const [near, k] of [[true, step * stride], [false, -step * stride]]) {
    const q = near ? 1 : 0.66, f = 0.15 * k, c = near ? legs : dim(legs, 0.8)
    swell(b, full ? [[f - 0.01, 0.02, 0.034, d * 0.6 * q], [f * 0.7 + 0.03, 0.25, 0.05, d * 0.78 * q], [f * 0.15, 0.44, 0.075, d * 0.86 * q]] : bend ? [[f - 0.03 + (k > 0 ? 0.05 : -0.05), 0.02, 0.036, d * 0.6 * q], [f + (k > 0 ? 0.1 : 0.06), 0.23, 0.052, d * 0.8 * q], [f * 0.2, 0.44, 0.075, d * 0.86 * q]] : [[f - 0.01, 0.02, 0.036, d * 0.6 * q], [f * 0.2 + 0.01, 0.42, 0.072, d * 0.84 * q]], c, { n: 3, cap: false })
    if (full) b.box(f + 0.03, 0, d * 0.33 * q, 0.14, 0.045, d * 0.62 * q, C.wood, 'flrtd'); else b.quad([f - 0.045, 0, d * 0.64 * q], [f + 0.11, 0, d * 0.6 * q], [f + 0.03, 0.055, d * 0.64 * q], [f - 0.045, 0.055, d * 0.64 * q], C.wood)
  }
  swell(b, long ? [[0, 0.01, 0.17, d * 0.85], [0, 0.54, 0.115, d * 0.95]] : [[0, 0.3 + dy, 0.145, d * 0.94], [0, 0.55 + dy, 0.1, d * 0.88]], cloth, { n: full ? 5 : 4, folds: 0.78, cap: long ? false : 'start' })
  swell(b, [[X(0.55), 0.54 + dy, 0.103, d * 0.89], ...(full || bend ? [[X(0.72), 0.72 + dy, bend ? 0.15 : 0.13, d]] : []), [X(0.78), 0.785 + dy, 0.125, d * 0.94], [X(0.84) + 0.01, 0.84 + dy, 0.045, d * 0.7]], top === 'helmet' && !long ? STEEL : cloth, { n: F3, folds: 0.85, cap: false })
  if (!long && full) swell(b, [[0, 0.525 + dy, 0.11, d * 0.96], [0, 0.565 + dy, 0.106, d * 0.96]], belt, { n: 5, cap: false })
  // head
  const x = 0.03 + X(0.92), y = 0.915 + dy, r = 0.078, h = d * 0.9
  swell(b, [[x - 0.01, y - r * 1.5, r * 0.5, h * 0.7], ...(full ? [[x, y - r * 0.8, r * 0.6, h * 0.86]] : []), [x + 0.004, y - (full ? 0 : r * 0.2), r * 0.84, h], ...(full ? [[x, y + r * 0.8, r * 0.6, h * 0.85]] : [])], skin, { n: F3, cap: false })
  if (full) b.tri([x + r * 0.62, y - r * 0.3, h * 0.66], [x + r * 1.02, y - r * 0.24, h * 0.5], [x + r * 0.72, y + r * 0.26, h * 0.6], skin); b.quad([x + r * 0.24, y + r * 0.02, h * 1.02], [x + r * 0.56, y + r * 0.02, h * 0.84], [x + r * 0.56, y + r * 0.2, h * 0.84], [x + r * 0.24, y + r * 0.22, h * 1.03], 0x3a2016)
  if (beard || top === 'cap') swell(b, [[x + r * 0.34, y - r * 1.35, r * 0.34, h * 0.86], [x + r * 0.16, y - r * 0.4, r * 0.72, h * 1.02], ...(full ? [[x - r * 0.45, y + r * 0.1, r * 0.35, h * 0.96]] : [])], hair, { n: 3, cap: full })
  const C2 = top === 'helmet' ? S.gilt : top === 'cap' ? cap : hair
  swell(b, [...(full || top === 'hair' ? [[x - r * 0.55, y - r * 0.5, r * 0.4, h * 0.85]] : []), [x - r * 0.2, y + r * 0.45, r * 0.9, h * 1.08], [x - r * 0.05, y + r * 1.05, r * 0.5, h * 0.8], ...(top === 'cap' ? [[x + r * 0.55, y + r * 1.45, r * 0.3, h * 0.95], [x + r * 0.95, y + r * 1.1, r * 0.12, h * 0.9]] : [])], C2, { n: 3, cap: 'end' })
  if (top === 'helmet') b.quad([x - r * 0.5, y + r * 0.9, h * 0.7], [x + r * 0.3, y + r * 1.05, h * 0.7], [x + r * 0.1, y + r * 1.75, h * 0.6], [x - r * 0.8, y + r * 1.4, h * 0.6], RED)
  if (top === 'wreath') swell(b, [[x - r * 0.12, y + r * 0.3, r * 0.98, h * 1.12], [x - r * 0.16, y + r * 0.62, r * 0.96, h * 1.12]], S.gilt, { n: 4, cap: false })
  arms.forEach(([e, f], i) => { const s = i ? [0.08 + X(0.77), 0.765 + dy, d * 0.6] : [-0.04 + X(0.77), 0.765 + dy, d * 0.88], o = (p) => [p[0], p[1] + dy, p[2] * d]; b.limb(s, o(e), 0.046, 0.038, cloth, F3, false); b.limb(o(e), o(f), 0.036, 0.03, top === 'cap' ? cloth : skin, 3, false); const q = o(f), w = 0.036; if (full && !i) b.at(q[0], q[1], q[2], () => b.lathe([[0, -w], [w, 0], [0, w]], 4, skin)); if (sword && !i) b.limb(q, [q[0] + sword[0], q[1] + sword[1], q[2]], 0.02, 0.008, STEEL, 3, false) })
  if (shield) { const n = full ? 8 : 6, [p, q] = [shield[0] + 0.02, shield[1] + dy - 0.1], R = (i, k, z) => [p + cos((i * tau) / n) * 0.155 * k, q + sin((i * tau) / n) * 0.215 * k, z]; for (let i = 0; i < n; i++) { b.quad(R(i, 1, d * 1.06), R(i + 1, 1, d * 1.06), R(i + 1, 0.78, d * 1.16), R(i, 0.78, d * 1.16), S.gilt); b.tri(R(i, 0.78, d * 1.16), R(i + 1, 0.78, d * 1.16), [p, q, d * 1.28], i % 2 ? face : dim(face, 0.85)) } }
}
const put = (b, x, y, s, o, flip = false) => b.at(x, y, 0, () => man(b, o), 0, [flip ? -s : s, s, s]) // s: height in metres
const point = [[[0.1, 0.68, 1.15], [0.27, 0.72, 1.1]]], raise = [[[-0.16, 0.86, 1.05], [-0.1, 1.06, 1.1]]], lead = [[[0.1, 0.62, 1.2], [0.2, 0.56, 1.2]]], beg = [[[0.12, 0.68, 1.1], [0.24, 0.84, 1.1]], [[0.18, 0.72, 0.9], [0.3, 0.86, 0.9]]]
const soldier = (i, o = {}) => ({ on: 'helmet', cloth: [RED, CREAM, TEAL][i % 3], step: i % 2 ? 1 : -1, ...o })
const parthian = (i, o = {}) => ({ on: 'cap', cloth: [GREEN, 0xb9713a, 0x7a5a86][i % 3], legs: [0xc79a5a, 0x7a5a86, OCHRE][i % 3], cap: [CREAM, 0xb9713a, 0x9a6f9a][i % 3], cloak: [0x7a5a86, TEAL, 0xb9713a][i % 3], hair: HAIR[i % 3], step: i % 2 ? 1 : -1, ...o })
const emperor = (o = {}) => ({ on: 'wreath', beard: true, cloth: LINEN, cloak: 0x7d2a55, belt: S.gilt, legs: FLESH, ...o })
// Things: a wall with towers and a gate, a ridge of ground, a standard, a rider.
function city(b, x, y, w, h, { towers = 2, gate = 0, dome = 0, stone = CREAM, heads = [] } = {}) {
  const d = 0.16, L = b.level, t = 0.3, T = (u, z) => [x + u, z]
  swellBox(b, x - w / 2, x + w / 2, y, y + h * 0.72, d, stone)
  if (L === 2) for (let i = 0, n = round(w / 0.26); i < n; i++) if (i % 2 === 0) swellBox(b, x - w / 2 + (i * w) / n, x - w / 2 + ((i + 1) * w) / n, y + h * 0.72, y + h * 0.82, d, stone)
  for (let i = 0; i < towers; i++) { const u = x + (towers < 2 ? 0 : (i / (towers - 1) - 0.5) * (w - t)); swellBox(b, u - t / 2 - 0.025, u + t / 2 + 0.025, y, y + h, d + 0.08, dim(stone, 0.94)); b.quad([u - t * 0.66, y + h, d + 0.1], [u + t * 0.66, y + h, d + 0.1], [u, y + h + 0.24, 0.1], [u, y + h + 0.24, 0.1], C.tiles[i % 2]); if (L === 2) for (const q of LEFT) b.tri(...((e) => (q > 0 ? e : e.reverse()))([[u + q * t * 0.66, y + h, d + 0.1], [u + q * t * 0.66, y + h, 0], [u, y + h + 0.24, 0.1]]), dim(C.tiles[1], 0.8)); if (L === 2) b.quad([u - 0.05, y + h * 0.68, d + 0.11], [u + 0.05, y + h * 0.68, d + 0.11], [u + 0.05, y + h * 0.85, d + 0.11], [u - 0.05, y + h * 0.85, d + 0.11], C.dark) }
  if (gate !== null && L) { const g = x + gate, n = L === 2 ? 5 : 2, r = 0.17, s = y + h * 0.3; b.quad([g - r, y, d + 0.035], [g + r, y, d + 0.035], [g + r, s, d + 0.035], [g - r, s, d + 0.035], C.dark); for (let i = 0; i < n; i++) b.tri([g, s, d + 0.035], [g + cos((i * pi) / n) * r, s + sin((i * pi) / n) * r, d + 0.035], [g + cos(((i + 1) * pi) / n) * r, s + sin(((i + 1) * pi) / n) * r, d + 0.035], C.dark) }
  if (dome && L) swell(b, [[x + dome, y + h * 0.72, 0.25, d * 0.8], [x + dome, y + h * 0.95, 0.25, d * 0.8], [x + dome, y + h * 1.14, 0.17, d * 0.7], [x + dome, y + h * 1.22, 0.03, d * 0.4]], TEAL, { n: 5 })
  if (L) for (const [u, arms] of heads) b.at(x + u, y + h * 0.72 - 0.33, -0.02, () => { if (L === 2) for (const q of LEFT) b.limb([q * 0.06, 0.38, 0.1], [q * (arms ? 0.16 : 0.1), arms ? 0.68 : 0.42, 0.16], 0.03, 0.022, GREEN, 3); swell(b, [[0, 0.24, 0.1, 0.12], [0, 0.42, 0.09, 0.12]], GREEN, { n: 3, cap: 'end' }); swell(b, [[0, 0.42, 0.045, 0.1], [0, 0.52, 0.062, 0.13]], FLESH, { n: 3 }); swell(b, [[-0.01, 0.52, 0.07, 0.13], [0, 0.64, 0.02, 0.08]], CREAM, { n: 3 }) })
}
const swellBox = (b, x0, x1, y0, y1, d, c) => { b.quad([x0, y0, d], [x1, y0, d], [x1, y1, d], [x0, y1, d], c); if (b.level < 2) return; b.quad([x0, y1, d], [x1, y1, d], [x1, y1, 0], [x0, y1, 0], c); b.quad([x0, y0, 0], [x0, y0, d], [x0, y1, d], [x0, y1, 0], dim(c, 0.72)); b.quad([x1, y0, d], [x1, y0, 0], [x1, y1, 0], [x1, y1, d], dim(c, 0.72)) }
function ledge(b, y, x0, x1, bumps, c = WARM) {
  if (!b.level) return // rough ground the men stand on
  const n = b.level === 2 ? bumps.length - 1 : 1; for (let i = 0; i < n; i++) { const p = x0 + ((x1 - x0) * i) / n, q = x0 + ((x1 - x0) * (i + 1)) / n, a = b.level === 2 ? bumps[i] : 0, e = b.level === 2 ? bumps[i + 1] : 0; b.quad([p, y - 0.13 - a, 0.04], [q, y - 0.13 - e, 0.04], [q, y, 0.24], [p, y, 0.24], c, 0.6, 0.6, 1, 1); b.quad([p, y, 0.24], [q, y, 0.24], [q, y, 0], [p, y, 0], c) }
}
const ROUGH = [0, 0.06, 0.01, 0.07, 0.03]
function standard(b, x, y, h, flag) { if (!b.level) return; if (b.level < 2) return pane(b, (u, v, q) => [u, v, q], x - 0.12, x + 0.12, y + h - 0.26, y + h, 0.09, flag ? RED : S.gilt); b.limb([x, y, 0.08], [x, y + h, 0.08], 0.028, 0.028, 0xe0b070, 3, false); if (flag) { b.quad([x - 0.15, y + h - 0.3, 0.12], [x + 0.15, y + h - 0.3, 0.12], [x + 0.15, y + h - 0.02, 0.12], [x - 0.15, y + h - 0.02, 0.12], RED); b.box(x, y + h - 0.03, 0.09, 0.36, 0.04, 0.04, S.gilt, 'flrtd') } else for (let i = 0; i < 3; i++) b.at(x, y + h - 0.1 - i * 0.16, 0.1, () => b.lathe([[0.075, 0], [0, 0.04]], 6, S.gilt), 0, 1, pi / 2) }
function rider(b, x, y, s, i, flip) {
  if (!b.level) return b.at(x, y, 0, () => { const q = [LINEN, CREAM][i % 2], z = 0.16; b.quad([-0.5, 0.45, z], [0.4, 0.45, z], [0.4, 0.78, z], [-0.5, 0.78, z], q); b.quad([0.22, 0.65, z], [0.42, 0.62, z], [0.7, 1.05, z], [0.4, 1.12, z], q); for (const p of [-0.42, 0.32]) b.quad([p - 0.05, 0, z], [p + 0.05, 0, z], [p + 0.08, 0.45, z], [p - 0.08, 0.45, z], q); b.at(-0.06, 0.6, 0.02, () => man(b, parthian(i, { arms: point })), 0, 0.8) }, 0, [flip ? -s : s, s, s])
  b.at(x, y, 0, () => { K.reliefHorse(b, { deep: 0.2, coat: [LINEN, CREAM][i % 2], mane: 0x8a5a34, strap: TEAL }); b.at(-0.06, 0.5, 0.07, () => man(b, parthian(i, { d: 0.17, long: true, arms: [[[0.12, 0.66, 1.2], [0.28, 0.66, 1.1]]], lean: 0.25 })), 0, 0.98); if (b.level === 2) swell(b, [[0.12, 0.42, 0.04, 0.24], [0.02, 0.7, 0.06, 0.25]], OCHRE, { n: 3 }), b.quad([0.06, 0.36, 0.25], [0.24, 0.36, 0.25], [0.18, 0.43, 0.25], [0.07, 0.43, 0.25], C.wood) }, 0, [flip ? -s : s, s, s])
}
// Four pictures, 4.72 wide and 3.92 high, read from the bottom up. x: -2.36 to 2.36.
const WAR = {
  nisibis(b) { // the army marches out and fights; above, the emperor speaks, and a rider leaves the city
    city(b, -1.72, 0.14, 1.2, 1.15, { gate: 0.05 })
    for (const [i, x] of [-0.82, -0.3, 0.22].entries()) put(b, x, 0.14, 1.22, soldier(i, { bend: true, stride: 0.95, lean: 0.12 + i * 0.05, shield: i === 1 ? null : [0.13, 0.62], arms: i === 1 ? raise : [], sword: [0.24, 0.12], face: [RED, TEAL][i % 2] }))
    b.at(1.12, 0.27, 0, () => man(b, parthian(0, { arms: [[[-0.1, 0.9, 1], [0.02, 1.08, 0.9]]] })), 0, 1.12, 0, pi / 2 - 0.12) // a fallen man
    put(b, 1.12, 0.44, 1.04, parthian(1, { bend: true, arms: beg, lean: -0.2 }), true); put(b, 1.86, 0.14, 1.22, parthian(2, { bend: true, lean: 0.16, arms: raise }))
    ledge(b, 1.98, -2.36, 2.36, ROUGH)
    speech(b, -0.95, 1.98)
    city(b, 1.78, 1.98, 1.06, 1.15, { gate: 0, dome: -0.02 }); rider(b, 0.92, 1.98, 0.64, 0, true)
  },
  edessa(b) { // a ram under a long roof goes at the walls; above, a king and his men before the emperor
    const x0 = -2.2, x1 = -0.42, r = 0.24
    swellBox(b, x0, x1, 1.12, 1.18, r, C.wood); b.quad([x0 - 0.06, 1.18, r + 0.06], [x1 + 0.06, 1.18, r + 0.06], [x1 + 0.06, 1.56, 0.02], [x0 - 0.06, 1.56, 0.02], 0xa8743c); if (b.level === 2) for (let i = 1; i < 7; i++) { const x = x0 + ((x1 - x0) * i) / 7; b.quad([x - 0.02, 1.19, r + 0.075], [x + 0.02, 1.19, r + 0.075], [x + 0.02, 1.54, 0.045], [x - 0.02, 1.54, 0.045], C.wood) }
    for (const x of [x0 + 0.05, x1 - 0.05]) swellBox(b, x - 0.05, x + 0.05, 0.14, 1.12, r, C.wood)
    if (b.level === 2) for (const x of [-1.55, -0.8]) b.limb([x, 0.84, 0.28], [x, 1.16, 0.22], 0.022, 0.022, 0xe0b070, 3, false) // the ram hangs in two slings
    ram(b, -1.2, 0.02, 0.9)
    if (b.level) { swellBox(b, 0.62, 1.86, 1.0, 1.52, 0.09, dim(CREAM, 0.78)); if (b.level === 2) for (let i = 0; i < 5; i++) swellBox(b, 0.62 + i * 0.27, 0.78 + i * 0.27, 1.52, 1.61, 0.09, dim(CREAM, 0.78)) } // the second wall, behind
    for (const [i, x] of [-1.78, -1.32, -0.86].entries()) put(b, x, 0.14, 0.92, soldier(i, { bend: true, stride: 0.9, lean: 0.2, arms: [[[0.06, 0.66, 1.3], [0.2, 0.8, 1.25]]] }))
    city(b, 1.24, 0.14, 1.75, 1.3, { gate: 0.28, towers: 3, heads: [[-0.45, true], [0.42, true]] }); put(b, 0.1, 0.14, 0.92, parthian(1, { arms: beg }), true)
    ledge(b, 1.98, -2.36, 2.36, ROUGH.slice().reverse())
    standard(b, -2.12, 1.98, 1.75, true); standard(b, -0.72, 1.98, 1.75, false)
    put(b, -1.72, 1.98, 1.42, soldier(0, { stride: 0.3, shield: [0.1, 0.6] })); put(b, -1.2, 1.98, 1.46, { long: true, cloth: LINEN, cloak: OCHRE, hair: HAIR[1], beard: true, arms: [] }); put(b, -0.52, 1.98, 1.58, emperor({ stride: 0.5, arms: point }))
    put(b, 0.42, 1.98, 1.36, parthian(2, { cloth: 0x7a5a86, cap: S.gilt, cloak: RED, lean: 0.28, stride: 0.6, arms: beg }), true); put(b, 1.06, 1.98, 1.4, parthian(0, { stride: 0.4, lean: 0.1, arms: lead }), true); put(b, 1.56, 1.98, 1.4, parthian(1, { stride: 0.4, arms: [] }), true); put(b, 2.04, 1.98, 1.42, parthian(2, { stride: 0.3, arms: [] }), true)
  },
  seleucia(b) { // attack on a city by a river, its riders fleeing along the bank; above, the people kneel
    for (const [i, x] of [-2.02, -1.46, -0.9].entries()) put(b, x, 0.14, 1.24, soldier(i, { bend: true, stride: 1, lean: 0.16, shield: [0.16, 0.74], face: [TEAL, RED, OCHRE][i], arms: i === 2 ? raise : [], sword: [0.24, 0.1] }))
    city(b, 0.1, 0.24, 1.25, 1.2, { gate: null, heads: [[-0.2, true], [0.22, true]] })
    { // the bank slopes from the front edge of the ledge up to the city's foot; the walls run down into it
      const J = b.level === 2 ? 3 : 1, n = b.level === 2 ? 8 : 1, X = (i) => -0.56 + (2.92 * i) / n, P = (i, j) => [X(i), 0.13 + (0.36 * j) / J + (j && j < J ? 0.03 * sin(i * 1.9 + j * 2) : 0), 0.29 - (0.1 * j) / J]
      for (let j = 0; j < J; j++) for (let i = 0; i < n; i++) b.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), j % 2 ? 0x9fd2da : 0x3f8fa6)
      if (b.level === 2) b.quad([X(0), 0.13, 0], [X(0), 0.13, 0.29], [X(0), 0.49, 0.19], [X(0), 0.49, 0], 0x2f7486)
    }
    rider(b, 1.72, 0.42, 0.82, 1, false)
    ledge(b, 1.98, -2.36, 2.36, ROUGH)
    for (const [i, x] of [-2.05, -1.5].entries()) put(b, x, 1.98, 1.42, parthian(i, { stride: 0.4, arms: i ? lead : [] }))
    put(b, -0.86, 1.98, 1.4, parthian(2, { kneel: true, arms: beg })); put(b, -0.22, 1.98, 1.4, parthian(0, { kneel: true, arms: beg }))
    put(b, 0.62, 1.98, 1.56, emperor({ stride: 0.5, arms: point }), true); standard(b, 1.08, 1.98, 1.78, false); standard(b, 1.98, 1.98, 1.78, true)
    for (const [i, x] of [1.38, 1.92].entries()) put(b, x, 1.98, 1.42, soldier(i + 1, { stride: 0.35, shield: [0.1, 0.58], face: [RED, TEAL][i] }), true)
  },
  ctesiphon(b) { // the great siege machine at the gate, the king fleeing on foot; above, the emperor speaks to the troops
    const w = 0xa8743c, d = 0.2
    // the machine: a tall mast with a sloping gangway behind it and a ram through the middle
    b.quad([-2.3, 0.14, d], [-1.98, 0.14, d], [-0.86, 1.22, d], [-0.86, 1.5, d], w); if (b.level === 2) { b.quad([-2.3, 0.14, 0], [-2.3, 0.14, d], [-0.86, 1.5, d], [-0.86, 1.5, 0], dim(w, 1.1)); for (let i = 1; i < 7; i++) { const t = i / 7, x = -2.14 + 1.2 * t, y = 0.2 + 1.12 * t; b.quad([x - 0.12, y + 0.1, d + 0.03], [x - 0.09, y + 0.12, d + 0.03], [x + 0.1, y - 0.06, d + 0.03], [x + 0.07, y - 0.08, d + 0.03].slice(), C.wood) } }
    swellBox(b, -0.9, -0.42, 0.14, 1.66, d + 0.05, w); swellBox(b, -0.98, -0.34, 1.62, 1.76, d + 0.09, C.wood)
    if (b.level === 2) { for (const y of [0.3, 1.2]) swellBox(b, -0.86, -0.46, y, y + 0.09, d + 0.085, C.wood); bar(b, (u, v, h) => [u, v, h], -0.86, 0.42, -0.46, 1.18, 0.07, d + 0.09, C.wood, d + 0.04) }
    ram(b, -0.5, 0.22, 0.86)
    put(b, -1.94, 0.5, 0.92, soldier(0, { bend: true, d: 0.26, stride: 0.6, lean: 0.24, shield: [0.14, 0.66] })); put(b, -1.38, 0.14, 0.98, soldier(1, { bend: true, d: 0.26, stride: 0.9, lean: 0.1, arms: raise, sword: [0.24, 0.1] }))
    city(b, 0.95, 0.14, 1.2, 1.3, { gate: 0, heads: [[-0.1, true]] })
    put(b, 1.98, 0.14, 1.24, parthian(2, { bend: true, cap: S.gilt, cloak: RED, cloth: 0x7a5a86, lean: 0.24, arms: raise })) // the king runs
    ledge(b, 1.98, -2.36, 2.36, ROUGH.slice().reverse())
    speech(b, -0.95, 1.98); city(b, 1.7, 1.98, 1.2, 1.2, { gate: 0.02, dome: -0.02 }); put(b, 0.86, 1.98, 1.24, soldier(2, { stride: 0.3, shield: [0.1, 0.6] }), true)
  },
}
function ram(b, x, l, y) {
  if (!b.level) return pane(b, (u, v, h) => [u, v, h], x - 0.5, x + 0.85 + l, y - 0.06, y + 0.06, 0.28, OCHRE) // the beam and the bronze head that gave it its name, looking to +x
  b.limb([x - 0.5, y, 0.27], [x + 0.62 + l, y, 0.27], 0.06, 0.065, 0xd6a05c, b.level === 2 ? 5 : 3, false); const h = x + 0.6 + l
  swell(b, [[h, y + 0.02, 0.12, 0.16], [h + 0.2, y - 0.03, 0.08, 0.13], [h + 0.29, y - 0.07, 0.04, 0.08]], S.gilt, { n: 4, z: 0.22 }); if (b.level === 2) for (let i = 0; i < 5; i++) { const a = -0.6 + i * 1.05, c = a + 1.05, P = (t, r) => [h + 0.02 - cos(t) * r, y + 0.03 + sin(t) * r, 0.41]; b.quad(P(a, 0.14), P(c, 0.14), P(c, 0.075), P(a, 0.075), i % 2 ? OCHRE : dim(S.gilt, 0.7)) }
}
function speech(b, x, y) { // the emperor on a platform, two officers behind him, soldiers before and behind with standards
  swellBox(b, x - 0.62, x + 0.5, y, y + 0.52, 0.2, CREAM); if (b.level === 2) for (const v of [0.17, 0.34]) b.quad([x - 0.6, y + v - 0.012, 0.23], [x + 0.48, y + v - 0.012, 0.23], [x + 0.48, y + v + 0.012, 0.23], [x - 0.6, y + v + 0.012, 0.23], WARM)
  put(b, x - 0.38, y + 0.52, 1.14, { long: true, cloth: CREAM, cloak: OCHRE, hair: HAIR[1], beard: true, d: 0.15 }); put(b, x + 0.18, y + 0.52, 1.26, emperor({ stride: 0.5, d: 0.18, arms: point }))
  standard(b, x - 1.26, y, 1.8, false); standard(b, x + 1.06, y, 1.8, true)
  put(b, x - 0.98, y, 1.26, soldier(1, { stride: 0.35, shield: [0.1, 0.58], face: TEAL })); for (const [i, q] of [0.82, 1.28].entries()) put(b, x + q, y, 1.24, soldier(i * 2, { stride: 0.35, shield: i ? [0.1, 0.58] : null, arms: i ? [] : raise }), true)
}
// Carts of booty, soldiers, and the beaten kneeling before Rome, who sits at the right end.
function booty(b, m, name) {
  const w = D.cols[1] - D.pil - D.side, h = 0.54, L = b.level, f = (u, v, q) => m(u, v, q), v = ['nisibis', 'edessa', 'seleucia', 'ctesiphon'].indexOf(name), tints = [[CREAM, LINEN], [OCHRE, LINEN], [LINEN, 0x9fc2b0], [0xe0a890, CREAM]][v < 0 ? 0 : v]
  pane(b, m, -w, w, D.small, D.war - 0.07, L ? 0.03 : 0.07, SKY); if (L) K.run(b, m, -w, w, [[0.03, D.war - 0.08], [0.16, D.war - 0.04], [0.16, D.war], [0, D.war]], PALE, { step: 99 })
  if (!L) return
  K.run(b, m, -w, w, L === 2 ? [[0, D.band, 0.7], [0.08, D.band + 0.06], [0.08, D.band + 0.16], [0.2, D.band + 0.24, 0.7], [0.2, D.small - 0.02], [0.03, D.small]] : [[0, D.band, 0.7], [0.18, D.small - 0.1], [0.18, D.small - 0.02], [0.03, D.small]], L === 2 ? [TRIM, S.gilt, TRIM, PALE, PALE] : PALE, { step: 99 })
  const y = D.small + 0.01
  for (const [i, x] of [-1.9, -0.86].entries()) { // two ox carts with booty
    on(b, m, x, y, 0.04, () => {
      swellBox(b, -0.36, 0.1, 0.18, 0.25, 0.14, C.wood); b.quad([0.08, 0.2, 0.15], [0.62, 0.24, 0.15], [0.62, 0.275, 0.15], [0.08, 0.25, 0.15], 0xb9813f) // the pole to the yoke
      const c = [OCHRE, RED, S.gilt, TEAL, GREEN], q = i + (v < 0 ? 0 : v)
      if (L === 2) for (let k = 0; k < 3; k++) swell(b, [[-0.28 + k * 0.15, 0.25, 0.075, 0.11], [-0.27 + k * 0.15, 0.38 + (k === 1 ? 0.09 : 0), 0.06, 0.1]], c[(k + q) % 5], { n: 3 }); else b.quad([-0.32, 0.25, 0.12], [0.06, 0.25, 0.12], [0.02, 0.43, 0.12], [-0.26, 0.43, 0.12], c[q % 5])
      b.at(-0.13, 0.13, 0.14, () => b.lathe([[0.13, 0], [0.13, 0.04], [0, 0.06]], L === 2 ? 8 : 4, [C.wood, S.gilt]), 0, 1, pi / 2)
    })
    K.procession(b, f, x + 0.15, x + 0.75, y, h, ['bull'], { h: 0.04, robe: CREAM, stone: LINEN, coat: i ? 0xd8a878 : LINEN, gap: 0.8 })
  }
  K.procession(b, f, 0.06, 1.5, y, h, v % 2 ? ['shield', 'man', 'toga'] : ['man', 'shield', 'man'], { h: 0.04, robe: tints[0], stone: tints[1], coat: LINEN, gap: 0.72 })
  on(b, m, 1.68, y, 0.04, () => b.at(0, 0, 0, () => man(b, parthian(v < 0 ? 2 : v, { kneel: true, arms: beg, d: 0.24 })), 0, 0.6))
  on(b, m, 2.12, y, 0.04, () => { // Roma on her seat, helmet and shield
    swellBox(b, -0.06, 0.2, 0, 0.2, 0.12, S.gilt); swell(b, [[-0.15, 0, 0.06, 0.12], [-0.12, 0.22, 0.065, 0.15], [0.06, 0.24, 0.09, 0.15]], RED, { n: 4, folds: 0.8 }); swell(b, [[0.06, 0.2, 0.09, 0.13], [0.07, 0.38, 0.075, 0.13], [0.06, 0.42, 0.03, 0.1]], LINEN, { n: 4 }); swell(b, [[0.05, 0.4, 0.03, 0.09], [0.045, 0.47, 0.035, 0.11]], FLESH, { n: 3 }); swell(b, [[0.055, 0.46, 0.045, 0.12], [0.07, 0.53, 0.02, 0.08]], S.gilt, { n: 3 })
    if (L === 2) { b.limb([0.03, 0.36, 0.13], [-0.13, 0.33, 0.17], 0.022, 0.016, FLESH, 3); b.limb([-0.15, 0.02, 0.17], [-0.12, 0.52, 0.17], 0.01, 0.01, S.gilt, 3); b.at(0.18, 0.13, 0.14, () => b.lathe([[0.12, 0], [0, 0.04]], 8, S.gilt), 0, 1, pi / 2) }
  })
}
// Victory with a captured suit of arms on a pole: origin the great arch's centre at its springing, metres, the right-hand one.
function victory(b) {
  const L = b.level, d = 0.3
  b.at(2.5, 3.78, 0, () => K.reliefWing(b, S.gilt, { d: 0.05, from: 0.95, to: -0.35, n: 6 }), 0, 1.55); b.at(2.15, 3.95, 0, () => K.reliefWing(b, dim(S.gilt, 0.9), { d: 0.03, from: 0.75, to: 0.1, n: 3 }), 0, [0.9, 0.5, 1])
  for (const [x, y, q] of [[3.84, 2.06, 1], [4.02, 2.42, 0.6]]) swell(b, [[x, y, 0.055, d * 0.6 * q], [x - 0.22, y + 0.36, 0.085, d * 0.8 * q]], FLESH, { n: 3 }); for (const [x, y, q] of [[3.84, 2.06, 1], [4.02, 2.42, 0.6]]) if (L) swell(b, [[x + 0.07, y - 0.2, 0.03, d * 0.4 * q], [x + 0.03, y - 0.05, 0.06, d * 0.6 * q], [x - 0.03, y + 0.04, 0.06, d * 0.6 * q]], FLESH, { n: 3 })
  swell(b, [[3.76, 2.36, 0.3, d * 0.62], [3.46, 2.7, 0.21, d * 0.86], [3.08, 3.08, 0.23, d], [2.8, 3.34, 0.22, d], [2.55, 3.55, 0.17, d * 0.9]], LINEN, { n: 6, folds: 0.76, cap: 'start' })
  swell(b, [[2.72, 3.4, 0.19, d * 0.88], [2.3, 3.74, 0.22, d], [2.14, 3.87, 0.18, d * 0.8], [2.07, 3.93, 0.08, d * 0.6]], LINEN, { n: 4, folds: 0.88, cap: false })
  b.at(1.96, 4.09, 0, () => K.reliefHead(b, 0, 0, 0.155, d * 0.95, { skin: FLESH, hair: 0x8a5628 }), 0, [-1, 1, 1])
  if (L === 1) { b.limb([2.2, 3.82, d * 0.7], [1.98, 4.06, d * 0.7], 0.09, 0.07, FLESH, 3, false); b.limb([2.25, 3.76, d], [1.66, 3.76, d * 1.1], 0.07, 0.05, FLESH, 3, false) }
  if (L === 2) { b.limb([2.86, 3.3, d * 1.15], [0.95, 4.1, d * 1.0], 0.03, 0.03, C.wood, 4, false); K.reliefArm(b, [2.2, 3.72, d * 0.8], [1.95, 3.6, d * 1.15], [1.68, 3.78, d * 1.12], 0.07, FLESH, FLESH); K.reliefArm(b, [2.4, 3.68, d * 0.8], [2.62, 3.28, d * 1.1], [2.5, 3.44, d * 1.2], 0.07, FLESH, FLESH) }
  // the arms on the pole: a breastplate with its skirt, and a helmet at the tip
  b.at(1.36, 3.94, 0, () => { swell(b, [[0, -0.2, 0.19, d * 0.9], [0, -0.06, 0.13, d * 1.1]], C.wine, { n: 4, folds: 0.7 }); swell(b, [[0, -0.08, 0.13, d * 1.1], [0, 0.17, 0.17, d * 1.25], [0, 0.25, 0.07, d * 0.8]], S.bronze, { n: 4 }); swell(b, [[0, 0.3, 0.1, d * 1.05], [0, 0.4, 0.1, d], [0, 0.5, 0.03, d * 0.7]], S.gilt, { n: 4 }) }, 0, 1.18, 0, 1.17)
}
// A Season: a winged boy on a rock, 1.2 m, with what his time of year gives.
function season(b, which) {
  const L = b.level, d = 0.2, [cloth, fruit] = { winter: [0x9a7ab0, 0x9fb0a6], spring: [GREEN, 0xf09ab0], summer: [OCHRE, 0xf0c04a], autumn: [RED, 0x7d2a75] }[which], cold = which === 'winter', body = cold ? cloth : FLESH
  swell(b, [[0, -0.68, 0.17, d * 0.8], [0.02, -0.3, 0.2, d], [0, 0, 0.17, d * 0.8]], WARM, { n: 3 })
  if (L === 2) for (const s of LEFT) b.at(s * 0.05, 0.66, 0, () => K.reliefWing(b, S.gilt, { n: 3, d: 0.03, from: 1.15, to: 0.35 }), 0, [s * 0.4, 0.56, 1])
  for (const s of LEFT) { swell(b, [[s * 0.1, 0, 0.05, d * 0.7], [s * 0.08, 0.28, 0.075, d * 0.85], [s * 0.05, 0.48, 0.09, d * 0.9]], body, { n: 3, cap: false }); if (L === 2) b.box(s * 0.12, 0, d * 0.5, 0.1, 0.05, d * 0.9, cold ? C.wood : FLESH, 'flrtd') }
  swell(b, [[0, 0.42, 0.14, d * 0.95], [0, 0.6, 0.15, d * 1.1], [0, 0.78, 0.14, d * 0.95], [0, 0.87, 0.05, d * 0.7]], body, { n: 4 }); swell(b, [[-0.16, 0.85, 0.05, d * 0.9], [-0.19, 0.3, 0.07, d * 0.8]], cloth, { n: 3, folds: 0.8 })
  swell(b, [[0, 0.86, 0.06, d * 0.8], [0, 0.97, 0.115, d * 1.1], [0, 1.1, 0.09, d]], FLESH, { n: 5 }); swell(b, [[0, 1.02, 0.132, d * 1.12], [0, 1.17, 0.07, d * 0.85]], cold ? cloth : HAIR[1], { n: 5 }) // a child's large head; Winter's is hooded
  if (L < 2) return
  for (const s of LEFT) b.quad([s * 0.045 - 0.014, 0.96, d * 1.13], [s * 0.045 + 0.014, 0.96, d * 1.13], [s * 0.045 + 0.014, 0.99, d * 1.13], [s * 0.045 - 0.014, 0.99, d * 1.13], 0x3a2016)
  b.limb([0.13, 0.78, d * 0.8], [0.19, 0.55, d * 1.25], 0.05, 0.042, body, 3, false); b.limb([0.19, 0.55, d * 1.25], [0.1, 0.54, d * 1.5], 0.042, 0.036, FLESH, 3); b.limb([-0.13, 0.78, d * 0.8], [-0.17, 0.56, d * 1.2], 0.05, 0.042, body, 3, false); b.limb([-0.17, 0.56, d * 1.2], [-0.03, 0.54, d * 1.5], 0.042, 0.036, FLESH, 3)
  if (which === 'summer') { b.limb([0.03, 0.4, d * 1.6], [0.03, 0.62, d * 1.6], 0.07, 0.035, fruit, 5, false); b.at(0.03, 0.62, d * 1.6, () => b.lathe([[0.035, 0], [0.13, 0.17], [0, 0.24]], 6, [fruit, OCHRE])) } // a sheaf
  else if (cold) for (const s of LEFT) { b.limb([0.03 + s * 0.05, 0.56, d * 1.6], [0.03 + s * 0.08, 0.3, d * 1.6], 0.025, 0.07, fruit, 4); b.limb([0.03 + s * 0.08, 0.3, d * 1.6], [0.03 + s * 0.1, 0.2, d * 1.6], 0.035, 0.01, OCHRE, 3) } // two ducks by the neck
  else if (which === 'autumn') for (const [x, y] of [[-0.04, 0.52], [0.09, 0.52], [0.03, 0.42], [0.03, 0.31]]) b.blob(x, y, d * 1.6, 0.07, 0.07, 0.06, fruit, 4) // grapes
  else b.at(0.03, 0.44, d * 1.6, () => { b.lathe([[0.06, 0], [0.14, 0.12]], 5, C.wood); b.lathe([[0.15, 0.11], [0.11, 0.21], [0, 0.25]], 5, [fruit, 0xf6d0d8]) }) // flowers
}
// A river god over a side bay, leaning on his jar: origin that arch's centre at its springing, metres, the right-hand one.
function river(b, i) {
  const d = 0.22, L = b.level, cloth = [TEAL, GREEN][abs(i) % 2]
  // the far leg drawn up, the near one stretched down the curve
  for (const [hip, knee, ankle, toe, q] of [[[1.8, 1.24], [2.2, 1.16], [2.12, 0.72], [2.27, 0.66], 0.72], [[1.76, 1.16], [1.98, 0.72], [2.12, 0.24], [2.27, 0.13], 1]]) {
    swell(b, [[...ankle, 0.05, d * 0.7 * q], [...knee, 0.085, d * 0.9 * q], [...hip, 0.12, d * q]], FLESH, { n: L === 2 ? 4 : 3 }); if (L === 2) b.limb([ankle[0] - 0.03, ankle[1] - 0.02, d * 0.45 * q], [...toe, d * 0.4 * q], 0.05, 0.03, FLESH, 4)
  }
  swell(b, [[2.06, 0.78, 0.13, d * 1.02], [1.9, 1.06, 0.18, d * 1.1], [1.68, 1.32, 0.17, d * 1.08]], cloth, { n: L === 2 ? 5 : 3, folds: 0.76 })
  swell(b, [[1.74, 1.24, 0.15, d * 0.95], [1.54, 1.5, 0.18, d * 1.04], [1.42, 1.64, 0.16, d * 0.9], [1.36, 1.71, 0.07, d * 0.6]], FLESH, { n: L === 2 ? 5 : 3, cap: false })
  b.at(1.33, 1.85, 0, () => { swell(b, [[0, -0.1, 0.07, d * 0.8], [0, 0.05, 0.1, d]], FLESH, { n: 4, cap: false }); swell(b, [[-0.03, -0.17, 0.05, d * 0.9], [-0.02, -0.05, 0.09, d * 1.04]], 0x9fb0a6, { n: 3 }); swell(b, [[0.02, 0.03, 0.12, d * 0.98], [0, 0.17, 0.06, d * 0.8]], 0x8a9d94, { n: 4 }) })
  if (L < 2) return
  K.reliefArm(b, [1.54, 1.62, d * 0.8], [1.82, 1.6, d * 1.1], [1.98, 1.78, d * 1.05], 0.06, FLESH, FLESH)
  b.limb([2.02, 1.34, d * 0.9], [1.97, 2.1, d * 0.85], 0.02, 0.035, LEAF, 3, false); for (const q of LEFT) b.tri(...((e) => (q > 0 ? e : e.reverse()))([[2.0, 1.45, d], [1.97 + q * 0.15, 1.95, d * 0.8], [1.97 + q * 0.03, 1.82, d]]), LEAF)
  swell(b, [[0.72, 1.8, 0.09, d * 0.8], [0.79, 1.78, 0.06, d * 0.7], [0.95, 1.74, 0.13, d], [1.14, 1.68, 0.08, d * 0.8]], OCHRE, { n: 4 }); b.quad([0.5, 1.84, d * 0.5], [0.72, 1.72, d * 0.5], [0.74, 1.88, d * 0.5], [0.52, 1.92, d * 0.5], 0x8fc6cf)
  K.reliefArm(b, [1.38, 1.62, d * 0.9], [1.22, 1.5, d * 1.15], [1.03, 1.68, d * 1.12], 0.055, FLESH, FLESH)
}
// A keystone: a scrolled bracket with a figure on it.
function keystone(b, m, u, y0, y1, w0, w1, out, who) {
  const L = b.level, f = (a, v, h) => m(u + a, v, h), P = [[y0, out * 0.55], [y0 + 0.1, out], [y0 + 0.26, out], [y0 + 0.36, out * 0.45], [y1 - 0.12, out * 0.45], [y1, out * 0.6]], W = (y) => w0 + ((w1 - w0) * (y - y0)) / (y1 - y0)
  for (let i = 0; i < 5; i++) { const [y, h] = P[i], [Y, H] = P[i + 1], a = W(y), c = W(Y); b.quad(f(-a, y, h), f(a, y, h), f(c, Y, H), f(-c, Y, H), i === 3 ? TEAL : PALE); if (L) { b.quad(f(a, y, h), f(a, y, 0), f(c, Y, 0), f(c, Y, H), dim(PALE, 0.85)); b.quad(f(-a, y, 0), f(-a, y, h), f(-c, Y, H), f(-c, Y, 0), dim(PALE, 0.85)) } }
  b.quad(f(-w0, y0, 0), f(w0, y0, 0), f(w0, y0, P[0][1]), f(-w0, y0, P[0][1]), dim(PALE, 0.6))
  const s = y1 - y0 - 0.1
  if (L === 1) on(b, f, 0, y0 + 0.1, out * 0.62, () => b.at(0, 0, 0, () => b.lathe([[0.26, 0], [0.3, 0.6], [0.12, 0.72], [0, 1]], 4, [who === 'mars' ? S.gilt : OCHRE, FLESH, HAIR[0]]), 0, s))
  if (L === 2 && who === 'mars') on(b, f, 0, y0 + 0.24, out * 0.95, () => { b.at(-0.06, 0, 0, () => { K.figure(b, 'general', { stone: FLESH, robe: OCHRE, cloak: RED, metal: S.gilt, leather: C.wine, fine: 0.8, spear: true }); b.at(0, 0.965, 0, () => b.lathe([[0.076, -0.03], [0.074, 0.04], [0, 0.09]], 6, S.gilt)); b.box(0, 1.01, -0.02, 0.03, 0.1, 0.17, RED, 'fblrt') }, 0, s - 0.14); b.at(0.36, 0.1, -0.05, () => trophy(b, 0.2), 0, 0.92) })
  if (L === 2 && who !== 'mars') on(b, f, 0, y0 + 0.1, out * 0.72, () => b.at(0, 0, 0, () => bust(b, who), 0, s))
}
// A half-figure for the keystones of the side bays, 1 high from the hips.
function bust(b, who) {
  const h = who === 'hercules', skin = h ? 0xc98c62 : FLESH
  b.lathe([[0.2, 0, 0.8], [0.22, 0.2], [0.32, 0.46], [0.3, 0.56], [0.1, 0.65]], 6, skin); b.limb([0, 0.6, 0.02], [0, 0.72, 0.04], 0.1, 0.09, skin, 4, false)
  b.blob(0, 0.82, 0.06, 0.13, 0.15, 0.14, skin, 6); b.at(0, 0.86, 0.02, () => b.lathe([[0.17, -0.02], [0.13, 0.12], [0, 0.17]], 6, h ? OCHRE : LEAF)); if (h) b.at(0, 0.73, 0.12, () => b.lathe([[0.02, -0.06], [0.09, 0.02], [0.06, 0.08]], 5, HAIR[2]))
  for (const s of LEFT) { b.quad([s * 0.09 - 0.02, 0.84, 0.195], [s * 0.05 + 0.025, 0.84, 0.205], [s * 0.05 + 0.025, 0.87, 0.2], [s * 0.09 - 0.02, 0.87, 0.19], 0x3a2016); b.limb([s * 0.29, 0.5, 0.02], [s * 0.36, 0.22, 0.12], 0.09, 0.075, skin, 4, false); b.limb([s * 0.36, 0.22, 0.12], s < 0 ? [-0.1, 0.24, 0.3] : [0.28, 0.44, 0.3], 0.075, 0.06, skin, 4) }
  b.quad([-0.28, 0.02, 0.2], [0.28, 0.02, 0.2], [-0.12, 0.3, 0.27], [-0.34, 0.54, 0.16], h ? OCHRE : GREEN)
  if (h) b.limb([0.28, 0.3, 0.32], [0.34, 0.95, 0.18], 0.04, 0.1, C.wood, 5); else for (const [x, y] of [[0.22, 0.44], [0.34, 0.44], [0.28, 0.34], [0.28, 0.53]]) b.blob(x, y, 0.36, 0.07, 0.07, 0.06, 0x6d2a6a, 4)
}
// The plinths: on the front a soldier leads a prisoner; on the two sides more of them, all walking the same way round.
function captives(b) {
  const L = b.level; if (!L) return
  const w = D.die, hi = 1.62, y = D.dieLow + 0.17
  let n = 0
  for (const e of LEFT) for (const x of COLS) for (const side of [0, 1, -1]) {
    const cx = x * e, z = side ? (D.Z + D.colZ + w) / 2 + 0.05 : D.colZ + w, half = side ? 0.64 : 0.55, m = faceTo(cx + (side * w) * e, e * z, (e > 0 ? 0 : pi) + (side * pi) / 2), i = n++
    pane(b, m, -half - 0.05, half + 0.05, D.dieLow + 0.1, D.dieTop - 0.08, 0.035, GROUND)
    
    if (L === 2) K.run(b, m, -half - 0.05, half + 0.05, [[0, D.dieLow + 0.06, 0.6], [0.23, D.dieLow + 0.09], [0.23, y], [0, y]], PALE, { step: 99, ends: 'lr' })
    const flip = side < 0 || (!side && x < 0), s = flip ? -1 : 1, a = side ? 0.32 : 0.29
    on(b, m, 0, y, 0.035, () => b.at(0, 0, 0, () => {
      const alone = side && abs(x) > 9 && side * x * e * e > 0 // on the outermost sides one prisoner stands by himself
      if (!alone) put(b, -a, 0, hi, { on: i % 2 ? 'hair' : 'helmet', beard: i % 2 > 0, hair: HAIR[i % 3], cloth: [CREAM, RED, LINEN][i % 3], cloak: [RED, TEAL, OCHRE][i % 3], stride: 0.5, step: i % 2 ? 1 : -1, arms: [[[0.05, 0.6, 1.25], [0.2, 0.54, 1.2]]], d: 0.15, full: !side })
      put(b, alone ? 0 : a - 0.03, 0, hi * 0.96, parthian(i, { stride: 0.5, step: i % 2 ? 1 : -1, arms: [[[-0.03, 0.58, 1.3], [0.08, 0.47, 1.25]], [[0.13, 0.6, 0.9], [0.1, 0.46, 1.1]]].slice(0, side ? 1 : 2), d: 0.15, full: !side }))
      if (L === 2 && !alone) { const q = [-a + 0.2 * hi, 0.54 * hi, 0.31]; b.limb(q, [a + 0.09, 0.46 * hi, 0.31], 0.014, 0.014, STEEL, 3, false) } // the chain
    }, 0, [s, 1, 1]))
  }
}
function reliefs(b) {
  const L = b.level, w = D.cols[1] - D.pil - D.side
  b.at(0, F, 0, () => {
    captives(b)
    both((m, front) => {
      const A = (u, v, h) => m(u, v, h + D.Z)
      for (const s of LEFT) {
        const at = (u, v, h) => A(u + s * D.side, v, h), name = front > 0 ? (s < 0 ? 'nisibis' : 'edessa') : s < 0 ? 'seleucia' : 'ctesiphon'
        booty(b, at, name)
        if (!L) { on(b, at, 0, D.war, 0.03, () => { WAR[name](b); pane(b, (u, v, h) => [u, v, h], -w, w, 1.88, 1.98, 0.06, WARM) }); continue }
        pane(b, at, -w, w, D.war, D.order, 0.03, GROUND); on(b, at, 0, D.war, 0.03, () => { ledge(b, 0.14, -w, w, ROUGH); WAR[name](b) })
        for (const q of LEFT) on(b, at, 0, D.springS, 0, () => b.at(0, 0, 0, () => river(b, front + s + q), 0, [q, 1, 1]))
        keystone(b, at, 0, D.springS + D.rs - 0.05, D.band, 0.26, 0.32, 0.46, (front + s) % 4 ? 'bacchus' : 'hercules')
        on(b, A, 0, D.spring, 0, () => b.at(0, 0, 0, () => { victory(b); b.at(4.0, 0.72, 0, () => season(b, front > 0 ? (s < 0 ? 'winter' : 'spring') : s < 0 ? 'summer' : 'autumn')) }, 0, [s, 1, 1]))
      }
      if (L) keystone(b, A, 0, D.spring + D.r - 0.06, D.order, 0.42, 0.56, 0.6, 'mars')
    })
  })
}
function square(b) { // pale slabs of the Forum, for the explorer only
  const G = [0xd9c7a2, 0xcdb992, 0xe2d2b0, 0xd2c09a], n = b.level === 2 ? 11 : 3, q = 34 / n
  b.quad([-17, 0.012, 17], [17, 0.012, 17], [17, 0.012, -17], [-17, 0.012, -17], 0xa8926c)
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -17 + i * q, z = -17 + j * q; b.quad([x + 0.03, 0.03, z + q - 0.03], [x + q - 0.03, 0.03, z + q - 0.03], [x + q - 0.03, 0.03, z + 0.03], [x + 0.03, 0.03, z + 0.03], b.jit(G[(i * 3 + j * 5) % 4], 0.04)) }
}
export default {
  id: 'severus', kind: 'grand', name: 'Arch of Septimius Severus', sub: 'At the head of the Forum, as it looked soon after AD 212',
  notes: [
    { kind: 'known', text: 'None of this stood in 49 BC. The Senate and people dedicated the arch in AD 203 to the emperor Septimius Severus and his two sons, for wars against the Parthians.' },
    { kind: 'known', text: 'One son, Caracalla, had the other, Geta, killed. Geta’s name was cut out of the fourth line and praise put in its place. That strip lies deeper, and the old pin holes still show.' },
    { kind: 'guessed', text: 'The empty base on the roof, with two broken feet. Coins put both sons up there, in the chariot, beside it or on horseback. The base is our invention, to show that Geta’s pictures went the way of his name.' },
    { kind: 'known', text: 'Coins show a chariot on top, usually with six horses; some are read as eight. All the bronzes are lost.' },
    { kind: 'likely', text: 'Riders at the two ends. The coins are too small to be sure what the figures beside the chariot are.' },
    { kind: 'likely', text: 'The four war panels are usually named Nisibis, Edessa, Seleucia and Ctesiphon. Scholars still argue, above all about Edessa and Seleucia. Which single events and kings they show is only likely. Read each from the bottom up.' },
    { kind: 'known', text: 'On the plinths Roman soldiers lead Parthian prisoners in soft caps. Each great panel really has many small figures; we show a few large ones.' },
    { kind: 'known', text: 'Over the middle arch: Victories with captured armour, and below them the four Seasons as boys. River gods lean over the side arches. Mars stands on the keystones.' },
    { kind: 'known', text: 'In Severus’s time you could only pass through the arch by steps, so no carts. About a hundred years later a paved ramp was laid through the middle bay.' },
    { kind: 'guessed', text: 'The steps on the Capitol side. The real ground there probably rose to the arch’s floor, with steps only towards the Forum. Our ground is level, so we give both sides seven.' },
    { kind: 'known', text: 'A small door high in the south end leads to a stair and four rooms inside the top. It is shut.' },
    { kind: 'likely', text: 'The bronze railing round the great cornice, and the bronze arms on the corner pillars. Fixing holes and coins speak for metal there; its form is guessed.' },
    { kind: 'guessed', text: 'All the colours, and the lamps. The panels were probably painted, but no colours are recorded in the sources we used.' },
  ],
  pieces: { outside: { w: 25.1, d: 11.8, h: 28, draw: outside, cell: 0.24, reach: 6 }, reliefs: { w: 23, d: 11.4, h: 14.4, draw: reliefs, cell: 0.13, reach: 5 }, square: { w: 34, d: 34, h: 0.1, draw: square } },
}
