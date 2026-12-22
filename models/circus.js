// The Circus Maximus as rebuilt under Trajan, about AD 103: five sections of seats across the track, the gallery under them, starting gates, barrier, sand and teams.
// Its numbers live in gallery/plan/circus.js, so the floor the game walks on and the stone drawn here can't drift apart. +x is south-east, the round end; +z the Aventine side.
// Bays run round the seats; t is the distance outwards from the wall round the track (0) to the street (18.05).
import { C, P, dim, mix, lamp, fleck, pi, merlons, amphora } from '../kit/parts.js'
import { STONE as M, column, figure, faceTo, overArch, wedges, torch } from '../kit/forum.js'
import { RACE, racer, chariot, driver, team, wreck, metae, eggs, dolphins, obelisk, pool, cybele, victoryColumn, aedicula, herm, fire } from '../kit/circus.js'
import { size, R, T, S, X1, Y1, Y2, A, B, C as TOP, N, ARCH, EAST, edge, on, at, off, wide, facing, straight, room, vomit, aisle, inZone, inHigh, temple, temples, zones, gaps, seatY, climbY, aisleY, latrine, gate, towers, links, onBarrier as Q, consus, murcia, section, sections, where, race, hands, LITTER } from '../gallery/plan/circus.js'
const { sin, cos, abs, min, max, round, sqrt, atan2, hypot } = Math, tau = 2 * pi, range = (n) => Array.from({ length: n }, (_, i) => i)
const PALE = [1.16, 1.02, 0.76], STONE = [1.08, 0.88, 0.58], DEEP = [0.8, 0.56, 0.32], MARBLE = [1.08, 1.0, 0.84], PLASTER = 0xf6e0b6, ROSE = 0xeebd8e, WARM = 0xe9a877, HONEY = 0xefcf9c, SHADE = 0xb98f66
const RED = 0xb03020, WINE = 0x8a2620, TEAL = 0x2b7f86, NAVY = 0x22506f, SAFFRON = 0xf0b045, GILT = M.gilt, DARK = 0x3a211a, WOOD = P.wood, PURPLE = 0x6d2a5a, SAND = 0xefc887
const [E1, E2, E3] = size.storeys, [G0, G1] = size.gallery, RM = size.room, OPEN = size.open, WAY = size.way
const bays = (k) => { const l = range(N).filter((i) => section(i) === k), out = []; for (const i of l) out.length && out.at(-1)[1] === i ? out.at(-1)[1]++ : out.push([i, i + 1]); return out } // [from, to) on each side of the track
const each = (k, fn) => { for (const [a, z] of bays(k)) for (let i = a; i < z; i++) fn(i) }
const pick = (c, j) => (Array.isArray(c) && !(typeof c[0] === 'number' && c[0] < 9) ? c[j % c.length] : c)
const end = (i, e, y, t) => (e.o === undefined ? at(i, e.u, y, t) : off(i, e.o, y, t))
// What is left of bay i at distance t, as pairs of ends.
function spans(i, t) {
  let out = [[{ u: 0 }, { u: 1 }]]
  for (const [a, z] of gaps(i, t)) { const w = wide(i, t) / 2; if (a <= -w && z >= w) return []; out = [[{ u: 0 }, { o: a }], [{ o: z }, { u: 1 }]] }
  return out
}
// A profile [[t, y, shade?], ...] run round the seats, seen from the track (from low and near to high and far). Straight bays without gaps are drawn `group` at a time.
function run(b, a, z, profile, color, { group = 2, vary = 0, mind = true, away = false } = {}) {
  const g = b.level ? group : group * 4
  for (let j = 0; j < profile.length - 1; j++) {
    const [t, y, k = 1] = profile[j], [t2, y2, K = 1] = profile[j + 1], m = (t + t2) / 2, c = pick(color, j)
    for (let i = a; i < z;) {
      const s = mind ? spans(i, m) : i === ARCH ? [] : [[{ u: 0 }, { u: 1 }]], full = s.length === 1 && s[0][0].u === 0 && s[0][1].u === 1
      let e = i + 1
      if (full) while (e < z && e - i < g && straight(i, e) && (!mind || (spans(e, m).length === 1 && !gaps(e, m).length))) e++
      const q = vary ? b.jit(c, vary) : c
      if (full) { const p = [at(e - 1, 1, y, t), at(i, 0, y, t), at(i, 0, y2, t2), at(e - 1, 1, y2, t2)]; away ? b.quad(p[1], p[0], p[3], p[2], q, k, k, K, K) : b.quad(...p, q, k, k, K, K) }
      else for (const [l, r] of s) { const p = [end(i, r, y, t), end(i, l, y, t), end(i, l, y2, t2), end(i, r, y2, t2)]; away ? b.quad(p[1], p[0], p[3], p[2], q, k, k, K, K) : b.quad(...p, q, k, k, K, K) }
      i = e
    }
  }
}
// Flat pieces of a wall in bay i at distance t, o from the middle. face: seen from the street; back: seen from the track.
const face = (b, i, l, r, y, Y, t, c, ...k) => b.quad(off(i, l, y, t), off(i, r, y, t), off(i, r, Y, t), off(i, l, Y, t), c, ...k)
const back = (b, i, l, r, y, Y, t, c, ...k) => b.quad(off(i, r, y, t), off(i, l, y, t), off(i, l, Y, t), off(i, r, Y, t), c, ...k)
const flat = (b, i, l, r, y, t, t2, c, ...k) => b.quad(off(i, r, y, t), off(i, l, y, t), off(i, l, y, t2), off(i, r, y, t2), c, ...k) // seen from above
const lidded = (b, i, l, r, y, t, t2, c, ...k) => b.quad(off(i, l, y, t), off(i, r, y, t), off(i, r, y, t2), off(i, l, y, t2), c, ...k) // seen from below
// A wall across the bay's width at offset o, from t to t2, looking towards the bay's middle (or away from it).
function cheek(b, i, o, t, t2, y, Y, c, { y2 = y, Y2: Z = Y, away = false, k = [] } = {}) { const p = [off(i, o, y, t), off(i, o, y2, t2), off(i, o, Z, t2), off(i, o, Y, t)]; (o < 0) !== away ? b.quad(p[1], p[0], p[3], p[2], c, ...(k.length ? [k[1], k[0], k[3], k[2]] : [])) : b.quad(...p, c, ...k) }
// A wall with a round arch in it, and the way through it to `deep`.
function pierced(b, i, t, y0, y1, half, crown, c, { n = 6, inward = false, side, deep, reveal = c, ring, floor } = {}) {
  if (b.level < 2) n = 4
  const w = side ?? wide(i, t) / 2, sp = crown - half, put = inward ? back : face, F = (a, r = half) => [cos(a) * r, sp + sin(a) * r]
  for (const s of w > half + 0.01 ? [-1, 1] : []) put(b, i, s < 0 ? -w : half, s < 0 ? -half : w, y0, y1, t, c, 0.92, 0.92, 1, 1)
  for (let k = 0; k < n; k++) {
    const [x, y] = F(pi - (pi * k) / n), [X, Y] = F(pi - (pi * (k + 1)) / n), p = [off(i, x, y, t), off(i, X, Y, t), off(i, X, y1, t), off(i, x, y1, t)]
    inward ? b.quad(p[1], p[0], p[3], p[2], c) : b.quad(...p, c)
    if (deep !== undefined) { const q = [off(i, x, y, deep), off(i, X, Y, deep), off(i, X, Y, t), off(i, x, y, t)]; (deep < t) !== inward || true ? b.quad(...(deep < t ? q : [q[3], q[2], q[1], q[0]]), reveal, 0.75, 0.75, 0.92, 0.92) : 0 }
    if (ring) { const h = inward ? -0.05 : 0.07, e = 0.24, [u, v] = F(pi - (pi * k) / n, half + e), [U, V] = F(pi - (pi * (k + 1)) / n, half + e), [g, G] = F(pi - (pi * k) / n, half + 0.03), [j, J] = F(pi - (pi * (k + 1)) / n, half + 0.03), q = [off(i, g, G, t + h), off(i, j, J, t + h), off(i, U, V, t + h), off(i, u, v, t + h)], col = pick(ring, k); inward ? b.quad(q[1], q[0], q[3], q[2], col) : b.quad(...q, col) }
  }
  if (deep !== undefined) { const [a, z] = deep < t ? [deep, t] : [t, deep]; for (const s of [-1, 1]) cheek(b, i, s * half, a, z, y0, sp, reveal, { k: [0.8, 0.95, 0.95, 0.8] }); if (floor) flat(b, i, -half, half, y0, a, z, floor) }
}
const lit = (b, v, fn) => b.lit(v, fn)

// ---------------------------------------------------------------------------------------------- the street front
const yawE = (i) => atan2(edge[i].n[0], edge[i].n[1])
function pilasters(b, i) { // on the left side of bay i, three storeys
  const p = on(i, T)
  b.at(p[0], 0, p[1], () => b.at(i === 0 ? 0.36 : i === N ? -0.36 : 0, 0, 0, () => {
    const q = (w, y, Y, h, c) => { b.quad([-w, y, h], [w, y, h], [w, Y, h], [-w, Y, h], c); b.quad([-w, y, 0], [-w, y, h], [-w, Y, h], [-w, Y, 0], c, 0.85, 0.85, 0.85, 0.85); b.quad([w, y, h], [w, y, 0], [w, Y, 0], [w, Y, h], c, 0.85, 0.85, 0.85, 0.85) }
    q(0.36, 0, 0.55, 0.19, DEEP); q(0.29, 0.55, 4.2, 0.13, PALE); q(0.38, 4.2, 4.55, 0.18, MARBLE)
    q(0.25, E1 + 0.02, E3 - 0.6, 0.085, PALE)
  }), yawE(i))
}
const CORNICE = [[E1, 0.65], [E2, 0.55], [E3, 0.6]]
function front(b, a, z) {
  for (const [y, h] of CORNICE) run(b, a, z, [[T, y - h, 0.75], [T + 0.09, y - h + 0.04], [T + 0.2, y - h * 0.4, 0.85], [T + 0.2, y], [T, y + 0.02]], [DEEP, PALE, MARBLE, PALE], { group: 6, mind: false, away: true })
  for (let i = a; i < z; i++) {
    if (i === ARCH) continue
    pilasters(b, i); if (i === z - 1 && (z === N || z === ARCH)) pilasters(b, z)
    const w = wide(i, T) / 2, kind = room(i), half = kind === 'way' ? WAY : size.arch, wall = b.jit(MARBLE, 0.03), F = (l, r, y, Y, t, c, ...k) => face(b, i, l, r, y, Y, T + t, c, ...k)
    // ground floor: an arch
    if (kind === 'latrine') { F(-w, w, 0, E1 - 0.65, 0, wall); F(-1.3, 1.3, 0.1, 3.3, 0.03, ROSE); for (const o of [-0.8, 0.8]) { F(o - 0.3, o + 0.3, 2.2, 2.75, 0.06, DARK) } F(-1.42, 1.42, 3.3, 3.5, 0.09, PALE) }
    else pierced(b, i, T, 0, E1 - 0.65, half, size.crown, wall, { deep: T - 0.7, reveal: STONE, ring: kind === 'way' ? [RED, PALE] : [PALE, STONE], n: kind === 'way' ? 8 : 5 })
    if (kind !== 'latrine') { flat(b, i, -half, half, S, T - 0.7, T, 0xe0c49a); F(-half, half, 0, S, 0, DEEP) }
    // two closed storeys with windows
    for (const [y0, y1, o, y, Y, c, hue] of [[E1, E2 - 0.55, 0.72, E1 + 0.95, E1 + 2.65, ROSE, RED], [E2, E3 - 0.6, 0.52, E2 + 1.15, E2 + 2.35, WARM, 0x2f6f78]]) {
      const k = b.jit(c, 0.035), dark = fleck(i, y0) < 0.35
      F(-w, w, y0, y1, 0, k)
      lit(b, dark ? 0 : 1.5, () => F(-o, o, y, Y, 0.025, DARK)); F(-o - 0.2, o + 0.2, y - 0.2, y, 0.07, PALE); F(-o - 0.2, o + 0.2, Y, Y + 0.22, 0.09, PALE); if (y0 === E1) { F(-o - 0.17, -o, y, Y, 0.05, hue); F(o, o + 0.17, y, Y, 0.05, hue) }
      if (y0 === E1 && fleck(i, 9) < 0.5) for (const s of [-1, 1]) F(s < 0 ? -o - 0.72 : o + 0.2, s < 0 ? -o - 0.2 : o + 0.72, y, Y, 0.06, i % 2 ? TEAL : 0x7d8c3a) // shutters
      else F(-0.05, 0.05, y, Y, 0.05, WOOD)
    }
    streetRoom(b, i, kind); if (kind === 'way') sign(b, i)
  }
}
// Over each passage to the track: long banners and a small gable on top of the wall, so it can be found from down the street. A guess.
function sign(b, i) {
  const near = b.level === 2, y = E3 - 0.02, hue = i < ARCH ? RED : NAVY, P3 = (o, y, t) => off(i, o, y, t), t1 = T + 0.1, t0 = T - 0.55
  for (const s of [-1, 1]) { const m = s * 1.68, put = (w, y0, y1, h, c) => face(b, i, m - w, m + w, y0, y1, T + h, c); put(0.4, E1 + 0.55, E2 - 0.62, 0.12, near ? GILT : hue); if (near) { put(0.33, E1 + 0.62, E2 - 0.69, 0.15, hue); put(0.33, E1 + 1.5, E1 + 1.75, 0.18, GILT); put(0.5, E2 - 0.64, E2 - 0.57, 0.17, C.bronze) } }
  const l = P3(-2.1, y, t1), r = P3(2.1, y, t1), a = P3(0, y + 1.6, t1), L = P3(-2.1, y, t0), R0 = P3(2.1, y, t0), A = P3(0, y + 1.6, t0)
  b.tri(l, r, a, hue); b.tri(R0, L, A, hue); b.quad(r, R0, A, a, GILT); b.quad(L, l, a, A, GILT)
  if (near) { for (const [q, w, t] of [[t1, 1, 0.05], [t0, -1, -0.05]]) { const c = P3(0, y + 0.58, q + t); b.at(c[0], c[1], c[2], () => b.relief(range(8).map((k) => [cos((k * tau) / 8) * 0.4, sin((k * tau) / 8) * 0.4]), 0.08, GILT, 0.6), facing(i) + (w > 0 ? 0 : pi)) } }
}
// What lies behind the arches on the street: shops, stairs, open passages.
const TRADES = ['bread', 'food', 'colours', 'wine', 'stars', 'fruit', 'money', 'cushions']
function streetRoom(b, i, kind, shelves = false) { // shelves: only what stands at the back of a shop, drawn with the gallery
  if (kind === 'latrine') return
  const t0 = RM, t1 = T - 0.7, g = kind === 'way' ? WAY : wide(i, 14.5) / 2 - 0.18, side = kind === 'way' ? MARBLE : kind === 'stair' ? HONEY : PLASTER, high = 4.5
  if (!shelves) {
  for (const s of [-1, 1]) { cheek(b, i, s * g, t0, t1, S, high, side, { k: [0.7, 0.95, 0.95, 0.7] }); if (kind === 'pass' || kind === 'way') { cheek(b, i, s * (g - 0.03), t0, t1, S, 1.25, WINE); cheek(b, i, s * (g - 0.04), t0, t1, 1.25, 1.36, SAFFRON) } }
  lidded(b, i, -g, g, high, t0, t1, WOOD, 0.8, 0.8, 0.8, 0.8); flat(b, i, -g, g, S, t0, t1, kind === 'way' ? 0xe6cfa6 : 0xd9b98a)
  if (kind === 'way' || kind === 'pass') { const h = kind === 'way' ? WAY : size.arch; back(b, i, -g, -h, S, high, t1, side); back(b, i, h, g, S, high, t1, side); overLunette(b, i, h, size.crown, t1, 5, true); back(b, i, -h, h, size.crown, high, t1, side); if (kind === 'way') { for (const s of [-1, 1]) lamp(b, ...off(i, s * 1.0, 3.2, 16), 3, 0) } return }
  face(b, i, -g, g, S, high, t0, kind === 'stair' ? HONEY : 0xb0704a, 0.8, 0.8, 0.7, 0.7)
  if (kind === 'stair') {
    for (let k = 0; k < 6; k++) { const t = t1 - 0.35 - k * 0.45, y = S + k * 0.27; face(b, i, -g, g, y, y + 0.27, t, PALE, 0.8, 0.8, 1, 1); flat(b, i, -g, g, y + 0.27, t - 0.45, t, STONE) }
    for (const y of [0.5, 1.25]) face(b, i, -size.arch, size.arch, y, y + 0.09, t1 + 0.27, C.bronze); for (let k = 0; k < 4; k++) { const o = -1.2 + k * 0.8; face(b, i, o - 0.04, o + 0.04, S, 1.45, t1 + 0.25, C.bronze) }
    return
  }
  }
  const trade = TRADES[Math.floor(fleck(i, 4) * 8)], hue = { bread: SAFFRON, food: RED, colours: TEAL, wine: WINE, stars: NAVY, fruit: 0x6f8a3c, money: 0x8f3440, cushions: 0xc7722c }[trade], tc = T - 1.0, O = (o, y, t) => off(i, o, y, t), yaw = facing(i)
  const thing = (o, y, t, fn) => { const p = O(o, y, t); b.at(p[0], p[1], p[2], fn, yaw) }
  // the counter, with a way in on the right
  if (!shelves) thing(-0.4, S, tc - 0.35, () => { b.box(0, 0, 0, 2.3, 0.92, 0.62, hue, 'fblr'); b.box(0, 0.92, 0, 2.44, 0.1, 0.74, MARBLE, 'fblrt') })
  else for (const y of [1.75, 2.6]) thing(0, y, t0 + 0.25, () => b.box(0, 0, 0, 2 * g - 0.1, 0.08, 0.46, WOOD, 'ft'))
  const on3 = (list) => list.forEach(([o, y, d, fn]) => !!d === shelves && thing(o, y, d ? t0 + 0.28 : tc - 0.35, fn)), loaf = (r, c) => () => b.lathe([[r, 0], [r * 0.9, r * 0.55], [0, r * 0.75]], 5, c), jar = (c, h = 0.55) => () => b.lathe([[0.08, 0], [0.19, h * 0.55], [0.09, h]], 5, c), bale = (w, h, c) => () => b.box(0, 0, 0, w, h, 0.42, c, 'flrt')
  if (trade === 'bread') on3([[-1.1, 1.19, 0, loaf(0.24, 0xd79a4c)], [-0.5, 1.19, 0, loaf(0.24, 0xc98438)], [0.1, 1.19, 0, loaf(0.24, 0xd79a4c)], [-0.9, 1.83, 1, loaf(0.26, 0xc98438)], [0, 1.83, 1, loaf(0.26, 0xd79a4c)], [0.9, 1.83, 1, loaf(0.26, 0xc98438)]])
  else if (trade === 'food') { on3([[-1.0, 1.19, 0, () => b.lathe([[0.3, 0], [0.26, 0.12], [0, 0.05]], 6, 0x7a3a22)], [-0.2, 1.19, 0, () => b.lathe([[0.3, 0], [0.26, 0.12], [0, 0.05]], 6, 0xc7722c)], [-0.9, 1.83, 1, jar(P.clay)], [0, 1.83, 1, jar(P.clayPale)], [0.8, 1.83, 1, jar(P.clay)]]); if (shelves) thing(1.0, 2.0, t0 + 0.9, () => { for (const x of [-0.25, 0, 0.25]) b.limb([x, 0.6, 0], [x, 0, 0], 0.05, 0.06, 0x9a4028, 4) }) }
  else if (trade === 'colours') { Object.values(RACE).forEach((c, k) => { if (!shelves) thing(-1.05 + k * 0.5, 1.19, tc - 0.35, bale(0.4, 0.28, c)); else thing(-1.2 + k * 0.8, 1.9, t0 + 0.08, () => b.both(() => b.tri([-0.3, 1.0, 0], [0, 0, 0.05], [0.3, 1.0, 0], c))) }) } // the four teams' caps, scarves and pennants
  else if (trade === 'wine') on3([[-1.1, 1.19, 0, jar(P.clay)], [-0.6, 1.19, 0, jar(C.bronze, 0.42)], [-1.2, 1.83, 1, jar(P.clay, 0.7)], [-0.6, 1.83, 1, jar(P.clayPale, 0.7)], [0, 1.83, 1, jar(P.clay, 0.7)], [0.6, 1.83, 1, jar(P.clayPale, 0.7)], [1.2, 1.83, 1, jar(P.clay, 0.7)]])
  else if (trade === 'stars') { if (shelves) thing(0, 1.5, t0 + 0.6, () => { b.both(() => { for (const x of [-1, -0.35, 0.35, 1]) b.quad([x - 0.33, -1.3, x * 0.1], [x + 0.33, -1.3, 0.1], [x + 0.33, 1.9, 0], [x - 0.33, 1.9, 0], x * x > 0.5 ? NAVY : 0x2f4a78, 0.8, 0.8) }); for (const [x, y] of [[-1, 0.9], [-0.4, 1.3], [0.3, 0.6], [0.9, 1.2]]) b.at(x, y, 0.13, () => b.relief(range(8).map((k) => { const q = k % 2 ? 0.07 : 0.17; return [cos((k * tau) / 8) * q, sin((k * tau) / 8) * q] }), 0.02, GILT)) }); else thing(-0.4, 1.19, tc - 0.35, () => b.blob(0, 0.16, 0, 0.17, 0.17, 0.17, 0xbfe0e4, 7)) } // a fortune-teller
  else if (trade === 'fruit') on3([[-1.1, 1.19, 0, bale(0.5, 0.2, 0xb8432f)], [-0.5, 1.19, 0, bale(0.5, 0.2, 0x6f8a3c)], [0.1, 1.19, 0, bale(0.5, 0.2, 0xe0a13a)], [-0.8, 1.83, 1, bale(0.8, 0.3, 0x6b4a7c)], [0.4, 1.83, 1, bale(0.8, 0.3, 0xd9b67e)]])
  else if (trade === 'money') { on3([[-1.0, 1.19, 0, () => b.lathe([[0.1, 0], [0.1, 0.2], [0, 0.2]], 6, GILT)], [-0.7, 1.19, 0, () => b.lathe([[0.1, 0], [0.1, 0.12], [0, 0.12]], 6, 0xc9ccd0)], [-0.1, 1.19, 0, bale(0.5, 0.05, WOOD)], [0.8, 1.83, 1, bale(0.7, 0.4, C.bronze)]]); if (!shelves) thing(-0.3, 1.8, tc - 0.4, () => b.both(() => { b.quad([-0.35, 0.3, 0], [0.35, 0.3, 0], [0.35, 0.34, 0], [-0.35, 0.34, 0], GILT); for (const x of [-0.33, 0.33]) b.tri([x - 0.14, -0.05, 0], [x + 0.14, -0.05, 0], [x, 0.3, 0], C.bronze) })) }
  else on3([[-1.0, 1.19, 0, bale(0.55, 0.2, RED)], [-0.3, 1.19, 0, bale(0.55, 0.2, SAFFRON)], [-0.9, 1.83, 1, bale(0.7, 0.55, TEAL)], [0, 1.83, 1, bale(0.7, 0.4, 0xc7722c)], [0.9, 1.83, 1, bale(0.7, 0.55, WINE)]])
  if (shelves) return
  thing(0.75, 3.1, T - 0.95, () => { b.box(0, 0, 0, 0.03, 0.9, 0.03, C.bronze, 'fl'); b.lathe([[0.15, -0.1], [0.18, 0.02]], 4, C.bronze); lit(b, 1.6, () => b.lathe([[0.07, 0], [0, 0.26]], 3, C.flame)) }); lamp(b, ...O(0.75, 3.1, T - 1.0), 3.2, 0.7)
}
// ---------------------------------------------------------------------------------------------- the seats
const ROW = { A: [MARBLE, [1.12, 1.05, 0.92]], B: [0xf3cd9e, 0xffe6c2], C: [0xb5623c, 0xc97a4c] }
function seats(b, a, z) {
  run(b, a, z, [[-0.12, S - 0.1, 0.7], [-0.12, 0.5], [0, 0.56], [0, 1.95, 0.9], [-0.1, 2.05], [-0.1, 2.3], [0.3, 2.3], [0.3, A.y, 0.8]].map((q) => q), [DEEP, PALE, MARBLE, DEEP, MARBLE, PALE, STONE], { group: 3 })
  run(b, a, z, [[0.35, A.y], [A.t + A.deep, A.y, 0.9]], ROW.A[1], { vary: 0.02 })
  for (let k = 1; k < A.rows; k++) { const t = A.t + A.deep * k, y = A.y + A.rise * k; run(b, a, z, [[t, y - A.rise, 0.7], [t, y], [t + A.deep, y, 0.86]], ROW.A, { vary: 0.02 }) }
  const t1 = A.t + A.rows * A.deep; run(b, a, z, [[t1, seatY(t1 - 0.1), 0.7], [t1, Y1], [B.t, Y1, 0.9], [B.t, B.y, 0.95]], [MARBLE, 0xe9cfa2, RED], { group: 3 })
  for (let k = 0; k < B.rows; k++) { const t = B.t + B.deep * k, y = B.y + B.rise * k; run(b, a, z, k ? [[t, y - B.rise, 0.66], [t, y], [t + B.deep, y, 0.84]] : [[t, y], [t + B.deep, y, 0.84]], k ? ROW.B : ROW.B[1], { vary: 0.03, group: 5 }) }
  const t2 = B.t + B.rows * B.deep; run(b, a, z, [[t2, Y2 - 0.41, 0.7], [t2, Y2], [TOP.t, Y2, 0.85], [TOP.t, TOP.y, 0.9]], [ROW.B[0], 0xe9cfa2, WINE], { group: 3 })
  for (let k = 0; k < TOP.rows; k++) { const t = TOP.t + TOP.deep * k, y = TOP.y + TOP.rise * k; run(b, a, z, k ? [[t, y - TOP.rise, 0.6], [t, y], [t + TOP.deep, y, 0.8]] : [[t, y], [t + TOP.deep, y, 0.8]], k ? ROW.C : ROW.C[1], { vary: 0.05, group: 5 }) }
  for (let i = a; i < z; i++) {
    if (i === ARCH) continue
    const w = wide(i, 0) / 2, m = min(1.6, w - 0.35)
    if (!room(i).startsWith('way')) { back(b, i, -m, m, 0.78, 1.8, -0.04, PALE); back(b, i, -m + 0.13, m - 0.13, 0.9, 1.68, -0.07, [M.porphyry, M.serpentine, 0xd9963c][i % 3]) }
    if (vomit(i)) mouth(b, i)
    if (aisle(i)) for (let k = 0; k < B.rows; k++) step(b, i, 0.55, B.t + B.deep * (k + 0.5), B.deep / 2, B.y + B.rise * k, k === B.rows - 1 ? 0.2 : B.rise / 2)
  }
}
function step(b, i, h, t, deep, y, rise, c = MARBLE) { back(b, i, -h, h, y, y + rise, t, c, 0.7, 0.7); flat(b, i, -h, h, y + rise, t, t + deep, c); for (const s of [-1, 1]) cheek(b, i, s * h, t, t + deep, y, y + rise, c, { away: true }) }
function mouth(b, i) { // where a stair from the gallery comes out among the seats: a doorway in a low white frame
  const h = 0.95, t0 = B.t, t1 = B.t + 2 * B.deep, y = B.y + 2 * B.rise + 0.55, e = 0.16
  for (const s of [-1, 1]) { cheek(b, i, s * h, t0, t1, Y1, B.y + 0.6, MARBLE, { Y2: y, k: [0.9, 0.7, 0.9, 1] }); cheek(b, i, s * (h + e), t0, t1, B.y, B.y + 0.6, MARBLE, { Y2: y, away: true }); const q = [off(i, s * h, B.y + 0.6, t0), off(i, s * h, y, t1), off(i, s * (h + e), y, t1), off(i, s * (h + e), B.y + 0.6, t0)]; b.quad(...(s < 0 ? q : q.reverse()), PALE) }
  back(b, i, -h, h, Y1, y, t1 - 0.04, HONEY); lit(b, 1.2, () => back(b, i, -0.62, 0.62, Y1, Y1 + 1.55, t1 - 0.07, DARK)); flat(b, i, -h - e, h + e, y, t1 - 0.04, t1 + 0.2, PALE); face(b, i, -h - e, h + e, y - 0.6, y, t1 + 0.2, MARBLE); flat(b, i, -h, h, Y1 - 0.01, t0, t1, DEEP)
}
// The open cut before a passage to the track (way) or over the stair to the seats (climb): walls that follow the seats, and the arch the vault begins at.
function cut(b, i, inner, outerO, tops, bottom, crown, hue) {
  tops.forEach(([t, t2, y], k) => {
    for (const s of [-1, 1]) {
      cheek(b, i, s * inner, t, t2, bottom(t), y, MARBLE, { y2: bottom(t2), k: [0.9, 0.85, 1, 1] }); cheek(b, i, s * outerO, t, t2, seatY(t + 0.01) - 0.5, y, MARBLE, { away: true })
      const l = s < 0 ? -outerO : inner, r = s < 0 ? -inner : outerO; flat(b, i, l, r, y, t, t2, PALE); back(b, i, l, r, k ? tops[k - 1][2] : bottom(t), y, t, MARBLE, 0.85, 0.85); if (k === tops.length - 1) face(b, i, l, r, y - 1, y, t2, MARBLE)
    }
  })
  const y = tops.at(-1)[2] + 0.15
  const front = OPEN - 0.05 // clear of the seats' riser in the same place
  pierced(b, i, front, crown - inner - 0.02, y, inner, crown, MARBLE, { inward: true, side: outerO, ring: hue, n: 8 }); flat(b, i, -outerO, outerO, y, front, OPEN + 0.22, PALE); face(b, i, -outerO, outerO, seatY(OPEN + 0.05) - 0.1, y, OPEN + 0.22, MARBLE)
}
function openings(b, a, z) {
  for (let i = a; i < z; i++) {
    if (room(i) === 'way') { cut(b, i, WAY, 2.1, [[0, 0.35, 2.3], [0.35, 3.35, 3.0], [3.35, 5.9, 3.95], [5.9, OPEN, 4.8]], () => S, 4.2, [RED, PALE]); flat(b, i, -WAY, WAY, S + 0.012, -0.6, OPEN, 0xe6cfa6); for (const s of [-1, 1]) { cheek(b, i, s * (WAY - 0.03), 0, OPEN, S, 1.25, WINE); cheek(b, i, s * (WAY - 0.04), 0, OPEN, 1.25, 1.37, SAFFRON); [[2.0, RED], [4.4, TEAL], [6.6, 0x3f7f63]].forEach(([t, c]) => cheek(b, i, s * (WAY - 0.03), t - 0.75, t + 0.75, 1.62, t < 3 ? 2.6 : 3.2, c)) } for (const s of [-1, 1]) { const p = off(i, s * 1.9, 3.0, 0.75); b.at(p[0], p[1], p[2], () => fire(b, 1.1), 0, 0.8); lamp(b, p[0], 4.3, p[2], 5, 1.1) } }
    const q = inZone(i), up = inHigh(i)
    if (q?.climb === i) { cut(b, i, 1.4, 1.7, [[B.t, 5.9, 3.95], [5.9, OPEN, 4.8]], climbY, climbY(OPEN) + 3.0, [0x3f7f63, PALE]); stairs(b, i, 1.4, 9.6, B.t, S, Y1, 17, OPEN) }
    if (q?.aisle === i) { // the stair to the upper walk
      const h = 1.25, n = 24, t0 = 4.75, t1 = 12.2; for (let k = 0; k < n; k++) { const t = t0 + ((t1 - t0) * k) / n, y = Y1 + ((Y2 - Y1) * k) / n, d = (t1 - t0) / n, r = (Y2 - Y1) / n; back(b, i, -h, h, y, y + r, t, MARBLE, 0.72, 0.72); flat(b, i, -h, h, y + r, t, t + d, b.jit(PALE, 0.03)) }
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const t = B.t + 1.44 * k, u = t + 1.44, y = (t) => aisleY(t) + 0.95; cheek(b, i, s * h, t, u, y(t) - 1.7, y(t), MARBLE, { y2: y(u) - 1.7, Y2: y(u) }); cheek(b, i, s * (h + 0.16), t, u, y(t) - 1.7, y(t), MARBLE, { y2: y(u) - 1.7, Y2: y(u), away: true }); const p = [off(i, s * h, y(t), t), off(i, s * h, y(u), u), off(i, s * (h + 0.16), y(u), u), off(i, s * (h + 0.16), y(t), t)]; b.quad(...(s < 0 ? p.reverse() : p), GILT) }
    }
    // marble screens with a gilt rail round the seats Lucius may walk on
    const screen = (o, t, t2, y) => { for (const s of [-1, 1]) { const p = [off(i, o + s * 0.08, y(t) - 0.5, t), off(i, o + s * 0.08, y(t2) - 0.5, t2), off(i, o + s * 0.08, y(t2) + 0.85, t2), off(i, o + s * 0.08, y(t) + 0.85, t)]; b.quad(...(s > 0 ? [p[1], p[0], p[3], p[2]].reverse().reverse() : p), MARBLE, 0.85, 0.85) } const e = [off(i, o - 0.1, y(t) + 0.85, t), off(i, o - 0.1, y(t2) + 0.85, t2), off(i, o + 0.1, y(t2) + 0.85, t2), off(i, o + 0.1, y(t) + 0.85, t)]; b.quad(...e, GILT); back(b, i, o - 0.08, o + 0.08, y(t) - 0.5, y(t) + 0.85, t, MARBLE) }
    if (q) for (const [e, s] of [[q.from, -1], [q.to, 1]]) if (e === i) { const o = s * (wide(i, 3) / 2 - 0.12); screen(o, 0.35, 1.35, () => A.y); screen(o, 1.35, 2.35, () => 1.95); screen(o, 2.35, 3.35, () => 2.3); screen(o, 3.35, B.t, () => Y1) }
    if (up) for (const [e, s] of [[up.high[0], -1], [up.high[1], 1]]) if (e === i) screen(s * (wide(i, 13) / 2 - 0.12), 12.2, TOP.t, () => Y2)
    if (up && i !== up.aisle) { const y = Y2 + 0.8; back(b, i, -wide(i, 12.3) / 2, wide(i, 12.3) / 2, Y2, y, 12.22, MARBLE, 0.85, 0.85); face(b, i, -wide(i, 12.3) / 2, wide(i, 12.3) / 2, Y2, y, 12.36, MARBLE, 0.85, 0.85); flat(b, i, -wide(i, 12.3) / 2, wide(i, 12.3) / 2, y, 12.2, 12.38, GILT) }
  }
}
function stairs(b, i, h, t0, t1, y0, y1, n, only, below = true) { // rising towards the track; only: draw the part nearer the track than this (or beyond it)
  for (let k = 0; k < n; k++) { const t = t0 + ((t1 - t0) * k) / n, d = (t0 - t1) / n, y = y0 + ((y1 - y0) * k) / n, r = (y1 - y0) / n; if (only !== undefined && (t - d / 2 < only) !== below) continue; face(b, i, -h, h, y, y + r, t, STONE, 0.75, 0.75); flat(b, i, -h, h, y + r, t - d, t, b.jit(PALE, 0.03)) }
}
// The timber gallery at the top: painted posts, pennants in the four colours, a tiled roof that drains inwards, and the wall behind.
const EAVE = [13.85, 11.0], RIDGE = [17.62, 12.55], roofY = (t) => EAVE[1] + ((t - EAVE[0]) / (RIDGE[0] - EAVE[0])) * (RIDGE[1] - EAVE[1]), HUES = Object.values(RACE)
function gallery(b, a, z) {
  const skip = (i) => i === ARCH || temple(i), o = { group: 5 }
  run(b, a, z, [[T - 0.5, TOP.y + 3 * TOP.rise, 0.7], [T - 0.5, 9.95, 0.8], [T - 0.5, 10.06], [T - 0.5, 12.5, 0.75]], [WINE, SAFFRON, 0xe0a070], o)
  run(b, a, z, [[T - 0.5, 12.5], [T - 0.5, E3], [T, E3]], [STONE, PALE], o)
  run(b, a, z, [[14.48, 10.5, 0.7], [14.12, 10.5, 0.7]], WOOD, { ...o, away: false }); run(b, a, z, [[14.12, 10.5], [14.12, 10.94]], 0xa8432e, o)
  run(b, a, z, [[EAVE[0], EAVE[1] - 0.1, 0.7], [EAVE[0], EAVE[1] + 0.06]], 0xc55230, o); run(b, a, z, [[T - 0.5, roofY(T - 0.5) - 0.12], [EAVE[0], EAVE[1] - 0.1]], 0x8a5638, o) // the ceiling
  for (let i = a; i < z; i++) {
    if (skip(i)) continue
    const lat = wide(i, 14.3)
    for (const u of i + 1 === N || skip(i + 1) ? [0, 1] : [0]) { const p = at(i, u, Y2, 14.27); b.at(p[0], p[1], p[2], () => { const c = (i + u) % 2 ? RED : 0x2f6f78, h = 10.5 - Y2; b.box(0, 0, 0, 0.26, h - 0.35, 0.26, c, 'flr'); b.box(0, h - 0.35, 0, 0.62, 0.35, 0.34, SAFFRON, 'flrd') }, facing(i) + pi) }
    b.both(() => { for (let k = 0; k < 4; k++) { const o = -lat / 2 + (lat * (k + 0.5)) / 4, q = lat / 9; b.tri(off(i, o + q, 10.52, 14.06), off(i, o - q, 10.52, 14.06), off(i, o, 9.75, 14.02), HUES[(k + i) % 4]) } })
    const n = 3
    for (let k = 0; k < n; k++) {
      const f = (u, t, h) => at(i, u, roofY(t) + h, t), u0 = k / n, u1 = (k + 1) / n, m = (u0 + u1) / 2, e = 0.042, c = b.jit(C.tiles[Math.floor(b.rand() * 4)], 0.06)
      b.quad(f(u1, EAVE[0], 0.05), f(u0, EAVE[0], 0.05), f(u0, RIDGE[0], 0.02), f(u1, RIDGE[0], 0.02), c, 1, 1, 0.86, 0.86)
      b.quad(f(m, EAVE[0], 0.24), f(m - e, EAVE[0], 0.05), f(m - e, RIDGE[0], 0.02), f(m, RIDGE[0], 0.2), c, 1, 0.72, 0.72, 1); b.quad(f(m + e, EAVE[0], 0.05), f(m, EAVE[0], 0.24), f(m, RIDGE[0], 0.2), f(m + e, RIDGE[0], 0.02), c, 0.72, 1, 1, 0.72)
    }
    if (i % 2) { lit(b, 1.1, () => back(b, i, -0.5, 0.5, 10.5, 11.5, T - 0.54, DARK)) } else back(b, i, -0.55, 0.55, 10.4, 11.6, T - 0.53, i % 4 ? TEAL : RED)
    if (i % 4 === 1) lamp(b, ...off(i, 0, 9.9, 14.9), 3.4, 0.8)
  }
  for (let i = a; i < z; i++) for (const [e, u] of [[i - 1, 0], [i + 1, 1]]) if (!skip(i) && (skip(e) || e < 0 || e === N)) { // close the gallery's ends, on both sides
    const p = (t, y) => at(i, u ? 0.993 : 0.007, y, t); b.both(() => { b.quad(p(14.0, Y2), p(T - 0.5, Y2), p(T - 0.5, roofY(T - 0.5)), p(14.0, roofY(14)), 0xd98a5c) })
  }
}
// The seats' ends towards the gates: one wall that follows the profile.
function butt(b, i, u) {
  const f = (t, t2, y, c = STONE) => { const p = [at(i, u, 0, t), at(i, u, 0, t2), at(i, u, y, t2), at(i, u, y, t)]; b.quad(...(u ? [p[1], p[0], p[3], p[2]] : p), c, 0.85, 0.85, 1, 1) }
  f(0, 0.35, 2.3); for (let t = 0.35; t < 3.3; t += 1) f(t, t + 1, seatY(t + 0.5)); f(3.35, B.t, Y1); for (let k = 0; k < B.rows; k++) f(B.t + k * B.deep, B.t + (k + 1) * B.deep, B.y + B.rise * k); f(12.2, 14.0, Y2); f(14.0, T - 0.5, 9); f(T - 0.5, T, E3)
}
function stand(k) {
  return (b) => {
    for (const [a, z] of bays(k)) {
      if (!b.level) { standFar(b, a, z); continue }
      front(b, a, z); seats(b, a, z); openings(b, a, z); gallery(b, a, z)
      if (a === 0) butt(b, 0, 0); if (z === N) butt(b, N - 1, 1)
      for (let i = a; i < z; i++) if (i % 9 === 4 && !temple(i) && i !== ARCH) { const p = off(i, 0, 0, 0.12); if (!room(i).startsWith('way')) { b.at(p[0], 2.3, p[2], () => fire(b, 0.8), 0, 0.7); lamp(b, p[0], 3.2, p[2], 4, 1) } }
    }
    for (const q of temples) if (section(q.from + 1) === k) shrine(b, q)
    if (k === 4) arch(b)
  }
}
function standFar(b, a, z) {
  const o = { group: 2 }, out = { ...o, mind: false, away: true }
  run(b, a, z, [[T, 0, 0.9], [T, E1]], MARBLE, out); run(b, a, z, [[T, E1], [T, E2]], 0xe4b487, out); run(b, a, z, [[T, E2], [T, E3]], 0xdd9d6e, out); for (const y of [E1, E2, E3]) run(b, a, z, [[T + 0.06, y - 0.45, 0.8], [T + 0.2, y]], PALE, out)
  for (let i = a; i < z; i++) {
    if (i === ARCH) continue
    for (const u of i === z - 1 ? [0, 1] : [0]) { const e = (v) => { const p = at(i, u, 0, T + 0.07), w = facing(i), o = v + (i === 0 && !u ? 0.3 : i === N - 1 && u ? -0.3 : 0); return [p[0] + cos(w) * o, p[2] - sin(w) * o] }, [x, q] = e(-0.29), [X, Q] = e(0.29); b.quad([x, 0, q], [X, 0, Q], [X, E3 - 0.6, Q], [x, E3 - 0.6, q], PALE) }
    if (room(i) !== 'latrine') lit(b, 0.15, () => { const c = 0x4a2f22, h = 1.6, f = (o, y) => off(i, o, y, T + 0.08); b.quad(f(-h, 0), f(h, 0), f(h, 2.9), f(-h, 2.9), c); b.quad(f(-h, 2.9), f(h, 2.9), f(h * 0.5, 4.2), f(-h * 0.5, 4.2), c) })
    lit(b, 0.5, () => { face(b, i, -0.75, 0.75, E1 + 0.9, E1 + 2.7, T + 0.06, 0x43261c); face(b, i, -0.55, 0.55, E2 + 1.1, E2 + 2.4, T + 0.06, 0x43261c) })
    { const m = min(1.6, wide(i, 0) / 2 - 0.35); if (!room(i).startsWith('way')) back(b, i, -m, m, 0.85, 1.75, -0.05, [M.porphyry, M.serpentine, 0xd9963c][i % 3]) }
    if (room(i) === 'way') sign(b, i)
    if (!temple(i)) { const f = (u, t) => at(i, u, roofY(t), t); b.quad(f(1, EAVE[0]), f(0, EAVE[0]), f(0, RIDGE[0]), f(1, RIDGE[0]), [0xd97046, 0xc95a36][i % 2], 1, 1, 0.9, 0.9); if (i % 2) { const p = off(i, 0, Y2, 14.2); b.at(p[0], p[1], p[2], () => b.quad([-0.22, 0, 0], [0.22, 0, 0], [0.22, 4, 0], [-0.22, 4, 0], i % 4 === 1 ? RED : 0x2f6f78), facing(i) + pi) } }
  }
  run(b, a, z, [[0, S, 0.8], [0, 2.3]], MARBLE, o); run(b, a, z, [[0, 2.3], [3.35, 2.65]], MARBLE, o); run(b, a, z, [[B.t, Y1, 0.8], [B.t, B.y]], RED, o); run(b, a, z, [[3.35, Y1], [B.t, Y1]], 0xe9cfa2, o); run(b, a, z, [[B.t, B.y], [12.2, 6.3]], 0xe9c79a, o); run(b, a, z, [[12.2, Y2], [TOP.t, Y2]], 0xe0c090, o); run(b, a, z, [[TOP.t, Y2, 0.8], [17.55, 9]], 0xa8603e, o)
  run(b, a, z, [[T - 0.5, 9, 0.6], [T - 0.5, 12.4, 0.8]], 0xb87850, o); run(b, a, z, [[13.9, 10.4], [13.85, 11.02]], 0xa8432e, o); run(b, a, z, [[T - 0.5, 12.5], [T - 0.5, E3], [T, E3]], PALE, o); run(b, a, z, [[T - 0.5, 12.3], [EAVE[0], 10.9]], 0x8a5638, o)
  if (a === 0) butt(b, 0, 0); if (z === N) butt(b, N - 1, 1)
}
// ---------------------------------------------------------------------------------------------- two temples among the seats
// Drawn in a frame that looks at the track: z = 0 the track's wall, so a point at distance t lies at z = -t; x across.
function shrine(b, q) {
  const pulv = q.id === 'pulvinar', A0 = at(q.from, 0, 0, 0), B0 = at(q.to, 1, 0, 0), W = abs(B0[0] - A0[0]) / 2, X = (A0[0] + B0[0]) / 2, z = A0[2], yaw = z > 0 ? pi : 0
  const y0 = 4.7, fr = pulv ? 5 : 7.4, colT = fr + 0.95, top = pulv ? 9.5 : 9.0, ent = 0.9, apex = pulv ? 12.95 : 12.3, half = W - 0.75, xs = pulv ? [-7.1, -4.4, -1.65, 1.65, 4.4, 7.1] : [-4.9, -1.75, 1.75, 4.9], near = b.level === 2, wall = pulv ? PURPLE : 0x9c3a2e
  const L = (x, y, t) => [X + (yaw ? -x : x), y, z + (yaw ? t : -t)] // model coordinates, for lamps
  b.at(X, 0, z, () => {
    const f = (l, r, y, Y, t, c, ...k) => b.quad([l, y, -t], [r, y, -t], [r, Y, -t], [l, Y, -t], c, ...k), up = (l, r, y, t, t2, c) => b.quad([l, y, -t], [r, y, -t], [r, y, -t2], [l, y, -t2], c)
    if (pulv) { // a marble front with gilded panels
      f(-W, W, Y1, y0 - 0.2, fr - 0.035, MARBLE, 0.85, 0.85); b.box(0, y0 - 0.2, -fr - 0.1, 2 * W, 0.26, 0.5, PALE, 'fbtd')
      if (near) for (const x of [-7.1, -4.3, -1.45, 1.45, 4.3, 7.1]) { f(x - 1.15, x + 1.15, Y1 + 0.3, y0 - 0.45, fr - 0.06, GILT); f(x - 1.03, x + 1.03, Y1 + 0.42, y0 - 0.57, fr - 0.09, abs(x) < 2 ? PURPLE : M.porphyry) }
    } else { // steps, and at their foot the bench of the judges
      const n = near ? 8 : 1, d = fr - 5; if (near) for (let k = 0; k < n; k++) { const t = 5 + (d * k) / n, y = Y1 + ((y0 - Y1) * k) / n, r = (y0 - Y1) / n; f(-W, W, y, y + r, t, MARBLE, 0.75, 0.75); up(-W, W, y + r, t, t + d / n, PALE) } else b.quad([-W, Y1, -5], [W, Y1, -5], [W, y0, -fr], [-W, y0, -fr], MARBLE)
      up(-W, W, Y1, 3.35, 5, 0xe9cfa2); f(-2.6, 2.6, Y1, 3.35, 3.6, RED, 0.8, 0.8); up(-2.6, 2.6, 3.35, 3.6, 3.75, GILT); if (near) { b.box(0, Y1, -4.55, 4.4, 0.56, 0.7, 0x9b5530); f(-W, W, 2.0, Y1, 3.32, MARBLE, 0.7, 0.7) }
    }
    up(-W, W, y0, fr, pulv ? 13.9 : 10.7, 0xf0dcc0); if (near && pulv) for (let k = 0; k < 7; k++) for (let j = 0; j < 3; j++) if ((k + j) % 2) up(-7.7 + k * 2.2, -5.5 + k * 2.2, y0 + 0.015, 6.9 + j * 2.2, 9.05 + j * 2.2, j % 2 ? 0x7f9f82 : 0x8f3b45)
    // side walls that follow the rows beside them
    for (const s of [-1, 1]) for (const [t, t2] of pulv ? [[5, 7.7], [7.7, 10.4], [10.4, 14], [14, 17.5]] : [[3.35, 5.9], [5.9, 7.7], [7.7, 10.4], [10.4, 14], [14, 17.5]]) { const Y = t >= 14 ? 10.9 : max(y0 + (t < fr ? -0.9 : 0.75), seatY(t2 - 0.05) + 0.7), lo = t < 5 ? Y1 - 0.4 : t < 7 ? 2.4 : 4.68; b.box(s * (W - 0.13), lo, -(t + t2) / 2, 0.26, Y - lo, t2 - t, MARBLE, 'fblr' + (t < 14 ? 't' : '')) }
    // back wall, columns, beam, gable
    const bt = pulv ? 13.8 : 10.6; f(-W + 0.26, W - 0.26, y0, top, bt, wall, 0.7, 0.7); if (near) { f(-W + 0.26, W - 0.26, y0, y0 + 1.1, bt - 0.03, pulv ? NAVY : WINE); f(-W + 0.26, W - 0.26, y0 + 1.1, y0 + 1.25, bt - 0.05, GILT) }
    b.quad([-half, top, -bt], [half, top, -bt], [half, top, -colT + 0.5], [-half, top, -colT + 0.5], near ? NAVY : dim(MARBLE, 0.7)); b.quad([-W, top, -17.5], [-half, top, -17.5], [-half, top, -colT], [-W, top, -colT], dim(MARBLE, 0.8)); b.quad([half, top, -17.5], [W, top, -17.5], [W, top, -colT], [half, top, -colT], dim(MARBLE, 0.8))
    if (near) for (const x of xs) for (let t = colT + 1.1; t < bt - 0.6; t += 1.7) b.at(x, top - 0.03, -t, () => b.quad([-0.4, 0, -0.4], [0.4, 0, -0.4], [0.4, 0, 0.4], [-0.4, 0, 0.4], GILT))
    for (const x of xs) b.at(x, y0, -colT, () => column(b, { h: top - y0, r: 0.3, shaft: pulv ? M.pavonazzetto : M.giallo, white: MARBLE, acanthus: GILT, slim: true, fluted: false }))
    const zf = -colT + 0.5, g = apex - top - ent, e = half + 0.3, yE = top + ent
    b.box(0, top - 0.04, zf - 0.45, 2 * half, ent * 0.55 + 0.04, 0.9, MARBLE, 'fblrd'); b.box(0, top + ent * 0.55, zf - 0.45, 2 * half - 0.06, ent * 0.45, 0.84, pulv ? 0x8f3440 : NAVY, 'flr')
    b.tri([-e, yE - 0.06, zf], [e, yE - 0.06, zf], [0, apex - 0.12, zf], pulv ? PURPLE : NAVY)
    for (const s of [-1, 1]) { // raking cornice and roof
      const p = [[s * (e + 0.15), yE - 0.02], [0, apex]], q = (y, zz) => p.map(([x, Y]) => [x, Y + y, zz]), [l0, l1] = q(-0.0, zf + 0.35), [h0, h1] = q(0.3, zf + 0.35), k0 = q(0.0, zf)
      const F = (...a) => b.quad(...(s < 0 ? a.slice(0, 4) : [a[1], a[0], a[3], a[2]]), a[4], ...(a.slice(5)))
      F(l0, l1, h1, h0, MARBLE); F(k0[0], k0[1], l1, l0, DEEP)
      const n = near ? 9 : 2, zb = -17.45, z1 = zf + 0.35; for (let k = 0; k < n; k++) { const a = z1 + ((zb - z1) * k) / n, c = z1 + ((zb - z1) * (k + 1)) / n, col = pulv ? b.jit(GILT, 0.05) : b.jit(C.tiles[k % 4], 0.05); F([h0[0], h0[1], a], [h1[0], h1[1], a], [h1[0], h1[1], c], [h0[0], h0[1], c], pulv ? mix(GILT, 0xc55230, 0.45) : col); if (near) { const m = (a + c) / 2, r = 0.13; F([h0[0], h0[1] + r, m + 0.12], [h1[0], h1[1] + r, m + 0.12], [h1[0], h1[1] + r, m - 0.12], [h0[0], h0[1] + r, m - 0.12], col); for (const w of [-1, 1]) b.quad(...(((w > 0) === (s < 0)) ? [[h0[0], h0[1], m + w * 0.22], [h1[0], h1[1], m + w * 0.22], [h1[0], h1[1] + r, m + w * 0.12], [h0[0], h0[1] + r, m + w * 0.12]] : [[h1[0], h1[1], m + w * 0.22], [h0[0], h0[1], m + w * 0.22], [h0[0], h0[1] + r, m + w * 0.12], [h1[0], h1[1] + r, m + w * 0.12]]), dim(col, 0.8)) } }
      b.box(s * (e + W) / 2, yE - 0.3, (zf - 17.45) / 2, W - e + 0.1, 0.3, -17.45 - zf < 0 ? 17.45 + zf : 1, STONE, 'flrt') // the ledge beside the roof
    }
    f(-W, W, 9, E3, 17.52, STONE) // the wall behind, seen over the roof
    const sun = (r, d) => { b.relief(range(12).map((k) => { const m = k % 2 ? 0.62 : 1; return [cos((k * tau) / 12 + 0.26) * r * m, sin((k * tau) / 12 + 0.26) * r * m] }), d, GILT, 0.5, 0.8) }
    if (pulv) {
      b.at(0, yE + g * 0.38, zf + 0.05, () => near ? (sun(0.8, 0.12), b.at(0, 0, 0.1, () => b.relief(range(8).map((k) => [cos((k * tau) / 8) * 0.42, sin((k * tau) / 8) * 0.42]), 0.12, 0xffd67a))) : b.relief(range(6).map((k) => [cos((k * tau) / 6) * 0.75, sin((k * tau) / 6) * 0.75]), 0.06, GILT))
      for (const s of [-1, 1]) { b.at(s * (e - 0.1), yE + 0.3, zf, () => near ? b.at(0, 0, 0, () => figure(b, 'lady', { stone: GILT, robe: GILT, cloak: GILT, fine: 0.5, spear: false }), 0, 1.5) : b.box(0, 0, 0, 0.5, 1.5, 0.4, GILT, 'fblrt')); if (near && s < 0) b.both(() => { for (const x of [4.4]) { const h = top - y0; b.quad([s * x - 1.1, y0 + 0.4, -colT - 0.5], [s * x - 0.5, y0 + 0.4, -colT - 0.42], [s * x + 0.2, top, -colT - 0.45], [s * x - 1.25, top, -colT - 0.5], 0x8a3a72, 0.8, 0.8); b.quad([s * x + 1.1, y0 + 0.4, -colT - 0.5], [s * x + 0.5, y0 + 0.4, -colT - 0.42], [s * x - 0.2, top, -colT - 0.45], [s * x + 1.25, top, -colT - 0.5], PURPLE, 0.8, 0.8) } }) }
      if (near) b.at(LITTER.x - X, y0, LITTER.z - z, () => { // a god's image on a litter, just carried in with the procession
        b.box(0, 1.42, 0, 1.0, 0.14, 1.3, GILT, 'fblrtd'); for (const s of [-1, 1]) b.limb([s * 0.72, 1.45, -1.5], [s * 0.72, 1.45, 1.5], 0.05, 0.05, WOOD, 4); b.box(0, 1.56, 0, 0.6, 0.25, 0.6, PURPLE, 'fblr'); b.at(0, 1.8, 0, () => figure(b, 'lady', { stone: M.ivory, robe: GILT, cloak: 0xb03528, fine: 0.5, spear: false }), 0, 1.35)
      })
      if (near) { // the gods on their couch, brought in by the procession, and the emperor's empty chair
        b.box(0, y0, -10.6, 9.6, 0.35, 2.4, MARBLE, 'flrt'); b.box(0, y0 + 0.35, -10.8, 8.6, 0.75, 1.3, GILT, 'flrt'); b.box(0, y0 + 1.1, -10.8, 8.4, 0.16, 1.2, PURPLE, 'flrt')
        for (const [x, w] of [[-3.1, 'king'], [-1.05, 'lady'], [1.05, 'general'], [3.1, 'lady']]) b.at(x, y0 + 1.26, -10.8, () => figure(b, w, { stone: M.ivory, robe: x < 0 ? GILT : M.ivory, cloak: PURPLE, metal: GILT }), 0, 2.05)
        b.at(0, y0, -8.2, () => { b.box(0, 0, 0, 1.8, 0.2, 1.5, MARBLE); b.box(0, 0.2, 0, 1.0, 0.5, 0.8, GILT); b.box(0, 0.7, -0.36, 1.0, 1.1, 0.14, GILT); b.box(0, 0.7, 0.04, 0.84, 0.12, 0.66, PURPLE) })
      }
    } else {
      b.at(0, apex + 0.1, zf - 0.1, () => { b.box(0, 0, 0, 0.7, 0.4, 0.6, MARBLE, 'fblrt'); if (near) { b.at(0, 1.08, 0, () => { b.both(() => { for (let k = 0; k < 11; k++) { const a = -0.45 + (k * (pi + 0.9)) / 10, c = cos(a), d = sin(a); b.tri([c * 0.4 - d * 0.1, d * 0.4 + c * 0.1, 0], [c * 0.4 + d * 0.1, d * 0.4 - c * 0.1, 0], [c * 1.15, d * 1.15, 0], GILT) } }); b.lathe([[0.2, -0.7], [0.55, -0.6, 0.8], [0.4, -0.35], [0.16, -0.25], [0.2, -0.2], [0.36, 0], [0.33, 0.25], [0, 0.42]], 8, [GILT, GILT, GILT, 0xffd67a]); for (const s of [-1, 1]) b.box(s * 0.13, 0.02, 0.33, 0.08, 0.07, 0.05, DARK, 'f') }) } else b.both(() => { b.quad([-0.45, 0.38, 0], [0.45, 0.38, 0], [0.3, 1.5, 0], [-0.3, 1.5, 0], GILT); for (let k = 0; k < 7; k++) { const a = (k * pi) / 6, c = cos(a), d = sin(a); b.tri([-d * 0.24, 1.1 + c * 0.24, 0], [d * 0.24, 1.1 - c * 0.24, 0], [c * 1.15, 1.1 + d * 1.15, 0], GILT) } }) }) // the god's shining head on top of his temple
      b.at(0, yE + g * 0.36, zf + 0.05, () => near ? sun(0.62, 0.12) : b.quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], GILT))
      if (near) { f(-1.3, 1.3, y0, 8.1, 10.55, MARBLE); lit(b, 1.4, () => f(-1.02, 1.02, y0, 7.8, 10.51, 0x7a3a1c)); for (const s of [-1, 1]) b.at(s * 3.3, y0, -9.7, () => { b.box(0, 0, 0, 1, 0.8, 0.8, MARBLE); b.at(0, 0.8, 0, () => figure(b, s < 0 ? 'king' : 'lady', { stone: M.ivory, robe: 0xe9b04a, cloak: RED, metal: GILT }), 0, 2.1) }) }
    }
    if (near) for (const s of [-1, 1]) b.at(s * (half - 1.2), y0, -fr - 0.6 + (pulv ? 0 : -0.1), () => fire(b, 1.3))
  }, yaw)
  for (const s of [-1, 1]) lamp(b, ...L(s * (half - 1.2), y0 + 2.1, fr + 0.6), 7, 1.5); lamp(b, ...L(0, y0 + 3, bt0(pulv)), 5, 0)
}
const bt0 = (p) => (p ? 11.5 : 9.4)
// ---------------------------------------------------------------------------------------------- the arch of Titus, in the middle of the round end
function arch(b) {
  const near = b.level === 2, cx = 176.6, Z = 3.8, X = 5.15, top = 8, att = 9.05, high = 12.2, H0 = 1.65, C0 = 5.6, H2 = 0.8, C2 = 3.5, XS = 3.42, luna = M.luna
  // the walls of the forecourt, cut through the seats, and the flanks beside the arch
  for (const [i, u] of [[ARCH - 1, 1], [ARCH + 1, 0]]) {
    const f = (t, t2, y, Y, c = MARBLE, k = 0.9) => { const p = [at(i, u, y, t), at(i, u, y, t2), at(i, u, Y, t2), at(i, u, Y, t)]; b.quad(...(u ? [p[1], p[0], p[3], p[2]] : p), c, k, k, 1, 1) }, tops = [[0, 0.35, 2.3], [0.35, 3.35, 3.0], [3.35, 5.9, 3.95], [5.9, 7.7, 4.8], [7.7, 9.4, 5.7], [9.4, 10.3, 6.5]]
    if (!near) { f(0, 5, 0, 3); f(5, 9.4, 0, 5.5) } else tops.forEach(([t, t2, y], k) => {
      f(t, t2, S, y); const q = (e) => (u ? e : -e), g = (tt, yy, e) => { const p = at(i, u, yy, tt), w = facing(i), s = q(-e); return [p[0] + cos(w) * s, yy, p[2] - sin(w) * s] }
      const T4 = [g(t, y, 0), g(t2, y, 0), g(t2, y, 0.35), g(t, y, 0.35)]; b.quad(...(u ? T4.reverse() : T4), PALE); const O = [g(t, 1.4, 0.35), g(t2, 1.4, 0.35), g(t2, y, 0.35), g(t, y, 0.35)]; b.quad(...(u ? O : [O[1], O[0], O[3], O[2]]), MARBLE)
      const lo = k ? tops[k - 1][2] : S, F = [g(t, lo, 0), g(t, lo, 0.35), g(t, y, 0.35), g(t, y, 0)]; b.quad(...(u ? F : [F[1], F[0], F[3], F[2]]), MARBLE)
    })
    if (near) { f(10.3, 10.35, S, 9); f(12.95, T, S, 9); f(10.35, 12.95, 2.85, 9) }
    const s = u ? 1 : -1; f(10.3, 14, near ? 9 : 0, high, STONE); f(14, T, near ? 9 : 0, E3, STONE); { const p = [at(i, u, 5, 10.3), at(i, u, 5, 14), at(i, u, high, 14), at(i, u, high, 10.3)]; b.quad(...(u ? p : [p[1], p[0], p[3], p[2]]), STONE) }
    const hw = (R + T) * sin(0.155); b.quad([cx + Z, 0, s * (s > 0 ? hw : X)], [cx + Z, 0, s * (s > 0 ? X : hw)], [cx + Z, E3, s * (s > 0 ? X : hw)], [cx + Z, E3, s * (s > 0 ? hw : X)], MARBLE); b.quad([cx + Z, E3, s * (X)], [cx + Z, E3, s * hw], [cx + Z - 0.6, E3, s * hw], [cx + Z - 0.6, E3, s * (X)].slice(), PALE)
    b.quad([cx - Z, 0, s * (s > 0 ? X : X + 0.9)], [cx - Z, 0, s * (s > 0 ? X + 0.9 : X)], [cx - Z, high, s * (s > 0 ? X + 0.9 : X)], [cx - Z, high, s * (s > 0 ? X : X + 0.9)], MARBLE)
  }
  b.quad([162.5, S + 0.012, 3.9], [172.8, S + 0.012, 5.4], [172.8, S + 0.012, -5.4], [162.5, S + 0.012, -3.9], 0xe6cfa6); b.quad([172.8, S + 0.012, 5.4], [181.1, S + 0.012, 6.6], [181.1, S + 0.012, -6.6], [172.8, S + 0.012, -5.4], 0xeadcc4); b.quad([181.1, 0, 6.5], [181.1, 0, -6.5], [181.1, S + 0.012, -6.5], [181.1, S + 0.012, 6.5], DEEP)
  b.at(cx, 0, 0, () => {
    if (!near) {
      b.box(0, 0, 0, 2 * X, high, 2 * Z, luna, 'fblrt')
      for (const s of [1, -1]) b.at(0, 0, 0, () => { lit(b, 0.6, () => { b.quad([-H0, 0, Z + 0.06], [H0, 0, Z + 0.06], [H0, 4, Z + 0.06], [-H0, 4, Z + 0.06], 0x6b4a3a); b.quad([-H0, 4, Z + 0.06], [H0, 4, Z + 0.06], [H0 * 0.55, C0, Z + 0.06], [-H0 * 0.55, C0, Z + 0.06], 0x6b4a3a); for (const e of [-1, 1]) b.quad([e * XS - H2, 0, Z + 0.06], [e * XS + H2, 0, Z + 0.06], [e * XS + H2, 3.3, Z + 0.06], [e * XS - H2, 3.3, Z + 0.06], 0x6b4a3a) }); for (const x of [-4.68, -2.13, 2.13, 4.68]) b.quad([x - 0.34, 0, Z + 0.35], [x + 0.34, 0, Z + 0.35], [x + 0.34, top, Z + 0.35], [x - 0.34, top, Z + 0.35], M.shade); b.box(0, top, Z, 2 * X, 1.05, 0.7, MARBLE, 'flrtd'); b.quad([-4.8, 9.5, Z + 0.06], [4.8, 9.5, Z + 0.06], [4.8, 11.75, Z + 0.06], [-4.8, 11.75, Z + 0.06], mix(M.luna, GILT, 0.3)) }, s > 0 ? 0 : pi)
      return b.at(0, high, 0, () => { b.box(0, 0, 0.6, 3.2, 1.9, 1.6, GILT, 'fblrt'); b.lathe([[0.4, 0.4], [0.4, 2.2], [0, 2.8]], 4, GILT) }, pi)
    }
    const c0 = -0.75, c1 = -3.15, low = 2.7 // the cross passage lies between these, `low` high
    for (const s of [1, -1]) b.at(0, 0, 0, () => { // both fronts
      const m = faceTo(0, Z, 0), W = (l, r, y, Y, c = luna, h = 0) => b.quad([l, y, Z + h], [r, y, Z + h], [r, Y, Z + h], [l, Y, Z + h], c)
      overArch(b, m, H0, C0 - H0, H0, top, luna, { n: 10 }); wedges(b, m, H0, 0.4, C0 - H0, M.ivory, { n: 11 })
      for (const e of [-1, 1]) { const q = faceTo(e * XS, Z, 0); overArch(b, q, H2, C2 - H2, H2, top, luna, { n: 6 }); wedges(b, q, H2, 0.26, C2 - H2, M.ivory, { n: 7, h: 0.06 }); W(min(e * H0, e * (XS - H2)), max(e * H0, e * (XS - H2)), 0, top); W(min(e * (XS + H2), e * X), max(e * (XS + H2), e * X), 0, top); W(e * XS - 0.72, e * XS + 0.72, 4.35, 6.5, GILT, 0.03); W(e * XS - 0.6, e * XS + 0.6, 4.47, 6.38, M.porphyry, 0.06); b.at(e * XS, 5.42, Z + 0.06, () => b.relief(range(9).map((k) => [cos((k * tau) / 9) * 0.42, sin((k * tau) / 9) * 0.42]), 0.1, GILT, 0.6)) }
      for (const x of [-4.68, -2.13, 2.13, 4.68]) { b.box(x, 0, Z + 0.33, 0.86, 1.35, 0.72, luna, 'flr'); b.box(x, 1.35, Z + 0.33, 1.0, 0.16, 0.8, M.ivory, 'flrtd'); b.at(x, 1.51, Z + 0.34, () => column(b, { h: top - 1.51, r: 0.33, shaft: luna, slim: true, acanthus: GILT })); b.box(x, top, Z + 0.3, 0.86, 1.05, 0.7, luna, 'flrd'); b.box(x, 8.85, Z + 0.3, 1.06, 0.2, 0.78, M.ivory, 'flrtd'); b.box(x, att, Z + 0.24, 0.62, 0.3, 0.56, M.ivory, 'flrt') }
      W(-X, X, top, 8.35, M.shade, 0.05); W(-X, X, 8.38, 8.8, 0x35587a, 0.03); b.box(0, 8.82, Z, 2 * X + 0.2, 0.23, 0.4, M.ivory, 'flrtd')
      for (let k = 0; k < 15; k++) if (![2, 5, 9, 12].includes(k)) { const x = -4.55 + k * 0.65; b.at(x, 8.4, Z + 0.04, () => { b.quad([-0.09, 0, 0], [0.09, 0, 0], [0.07, 0.28, 0], [-0.07, 0.28, 0], luna); b.quad([-0.045, 0.28, 0], [0.045, 0.28, 0], [0.045, 0.38, 0], [-0.045, 0.38, 0], luna) }) } // a small frieze of people walking
      W(-X, X, att, high, luna); W(-5.0, 5.0, 9.45, 11.8, M.ivory, 0.04); b.box(0, high - 0.33, Z, 2 * X + 0.24, 0.3, 0.46, M.ivory, 'flrtd')
    }, s > 0 ? 0 : pi)
    for (const s of [-1, 1]) b.quad(...(s > 0 ? [[X, 0, Z], [X, 0, -Z], [X, high, -Z], [X, high, Z]] : [[-X, 0, -Z], [-X, 0, Z], [-X, high, Z], [-X, high, -Z]]).map((p) => [p[0], p[1] ? p[1] : low, p[2]]), luna); b.quad([-X, high, Z], [X, high, Z], [X, high, -Z], [-X, high, -Z], STONE)
    for (const [x0, x1] of [[-X, -XS - H2], [-XS + H2, -H0], [H0, XS - H2], [XS + H2, X]]) { const w = x1 - x0, x = (x0 + x1) / 2; b.box(x, 0, (Z + c0) / 2, w, low, Z - c0, M.ivory, 'lrb'); b.box(x, 0, (c1 - Z) / 2, w, low, c1 + Z, M.ivory, 'lrf'); b.quad([x0, low, c1], [x1, low, c1], [x1, low, c0], [x0, low, c0], dim(M.ivory, 0.7)) }
    for (const s of [-1, 1]) { const x = s * H0, q = [[x, low, -Z], [x, low, Z], [x, C0 - H0, Z], [x, C0 - H0, -Z]]; b.quad(...(s > 0 ? [q[1], q[0], q[3], q[2]].reverse().reverse() : q), M.ivory) }
    for (const [x, r, sp, n, hue] of [[0, H0, C0 - H0, 9, NAVY], [-XS, H2, low, 5, M.ivory], [XS, H2, low, 5, M.ivory]]) for (let k = 0; k < n; k++) { const a = (pi * k) / n, c = (pi * (k + 1)) / n, F = (a, z, q = r) => [x + cos(a) * q, sp + sin(a) * q, z]; b.quad(F(a, Z), F(c, Z), F(c, -Z), F(a, -Z), M.ivory, 0.85, 0.85, 0.8, 0.8); if (x === 0 && k > 0 && k < n - 1) for (let j = 0; j < 4; j++) { const z = Z - 0.5 - j * 1.8, u = (c - a) * 0.17; b.quad(F(a + u, z, r - 0.03), F(c - u, z, r - 0.03), F(c - u, z - 1.35, r - 0.03), F(a + u, z - 1.35, r - 0.03), j % 2 ? hue : RED) } }
    b.at(0, high, 0.2, () => { b.box(0, 0, 0.6, 4.4, 0.95, 4.6, luna, 'fblrt'); b.at(0, 0.95, -0.1, () => { [-1.26, -0.42, 0.42, 1.26].forEach((x, k) => b.at(x, 0, 1.5, () => racer(b, { coat: b.jit(GILT, 0.03), colour: GILT, mane: dim(GILT, 0.75), pose: k % 2, turn: x * 0.12 }))); b.at(0, 0, -0.9, () => { chariot(b, GILT, { pole: 0 }); b.at(0, 0.5, 0, () => figure(b, 'king', { stone: GILT, robe: dim(GILT, 0.9), cloak: GILT }), 0, 2.2) }) }, 0, 0.8) }, pi) // Titus in a gilded chariot, facing the track
  }, pi / 2)
  if (near) for (const s of [-1, 1]) for (const x of [cx + Z + 0.0, cx - Z - 0.0]) lamp(b, x + (x > cx ? 0.5 : -0.5), 3.4, s * 2.13, 5, 0.9)
  if (near) for (const s of [-1, 1]) { for (const e of [-1, 1]) b.at(cx + e * (Z + 0.72), 2.9, s * 2.13, () => { b.lathe([[0.04, -0.3], [0.14, 0], [0, 0.02]], 5, C.bronze); lit(b, 1.7, () => b.lathe([[0.08, 0], [0.12, 0.14], [0, 0.44]], 4, [C.ember, C.flame])) }) }
}
// ---------------------------------------------------------------------------------------------- the gallery under the seats
const VAULT = [[G0, 3.35], [10.7, 4.3], [(G0 + G1) / 2, 4.62], [12.6, 4.3], [G1, 3.35]]
const paint = (b, i, put, t, s, half, w, h = 3.35) => { for (const e of [-1, 1]) { const l = e < 0 ? -w : half, r = e < 0 ? -half : w; if (r - l > 0.05) { put(b, i, l, r, S, 1.2, t + s * 0.03, WINE); put(b, i, l, r, 1.2, 1.31, t + s * 0.045, SAFFRON) } } }
function under(k) {
  return (b) => {
    each(k, (i) => {
      if (i === ARCH) return
      const kind = room(i), wo = wide(i, G1) / 2, wi = wide(i, G0) / 2, z = inZone(i), way = kind === 'way', hue = i % 2 ? PLASTER : 0xefd3a2
      if (inHigh(i)) return kind === 'shop' && streetRoom(b, i, kind, true)
      b.quad(at(i, 1, S, G0), at(i, 0, S, G0), at(i, 0, S, G1), at(i, 1, S, G1), b.jit(0xdfc094, 0.08))
      // the wall towards the street rooms, seen from inside
      const oh = way ? WAY : kind === 'latrine' ? 1.3 : 1.55, oc = way ? 4.2 : kind === 'latrine' ? 3.1 : 3.3, high = way ? 4.62 : 3.35
      if (way || kind === 'pass' || kind === 'latrine') { pierced(b, i, G1, S, high, oh, oc, hue, { inward: true, deep: RM + 0.02, reveal: HONEY, ring: [way ? RED : 0x3f7f63, PALE], floor: 0xd9b98a, n: way ? 8 : 5 }); face(b, i, -wide(i, RM) / 2, -oh, S, 4.5, RM + 0.02, PLASTER); face(b, i, oh, wide(i, RM) / 2, S, 4.5, RM + 0.02, PLASTER); if (!way) face(b, i, -oh, oh, oc, 4.5, RM + 0.02, PLASTER); overLunette(b, i, oh, oc, RM + 0.02, way ? 8 : 5); paint(b, i, back, G1, -1, oh, wo) }
      else { back(b, i, -wo, wo, S, high, G1, hue); paint(b, i, back, G1, -1, 0, wo); if (i % 3 === 1) { back(b, i, -0.6, 0.6, S, 2.5, G1 - 0.06, PALE); back(b, i, -0.46, 0.46, S, 2.36, G1 - 0.09, 0x8c4b2a) } else { back(b, i, -1.3, 1.3, 1.6, 2.85, G1 - 0.03, SAFFRON); back(b, i, -1.19, 1.19, 1.71, 2.74, G1 - 0.055, [TEAL, NAVY, 0x3f7f63][i % 5 % 3]); if (i % 6 === 0) frieze(b, i); else b.at(...off(i, 0, 2.22, G1 - 0.06), () => b.relief(range(9).map((k) => [cos((k * tau) / 9) * 0.3, sin((k * tau) / 9) * 0.3]), 0.03, SAFFRON), facing(i) + pi) } }
      // the wall under the seats
      if (way) { pierced(b, i, G0, S, high, WAY, 4.2, hue, { side: wi, ring: [RED, PALE], n: 8 }); paint(b, i, face, G0, 1, WAY, wi); passage(b, i) }
      else if (z?.climb === i) { pierced(b, i, G0, S, high, 1.4, 3.25, hue, { side: wi, ring: [0x3f7f63, PALE] }); paint(b, i, face, G0, 1, 1.4, wi); climb(b, i) }
      else if (vomit(i)) { // a stair to the seats behind a low gate
        pierced(b, i, G0, S, high, 0.95, 3.0, hue, { side: wi, deep: G0 - 2.2, reveal: HONEY, ring: [RED, PALE] }); paint(b, i, face, G0, 1, 0.95, wi); flat(b, i, -0.95, 0.95, S, G0 - 0.3, G0, 0xd9b98a); for (let q = 0; q < 6; q++) { const t = G0 - 0.3 - q * 0.3, y = S + q * 0.24; face(b, i, -0.95, 0.95, y, y + 0.24, t, PALE, 0.8, 0.8); flat(b, i, -0.95, 0.95, y + 0.24, t - 0.3, t, STONE) } face(b, i, -0.95, 0.95, S, 3, G0 - 2.2, DARK)
        for (const y of [0.45, 1.2]) face(b, i, -0.95, 0.95, y, y + 0.08, G0 - 0.12, C.bronze); for (let q = 0; q < 3; q++) face(b, i, -0.54 + q * 0.5, -0.46 + q * 0.5, S, 1.35, G0 - 0.12, C.bronze)
      } else if (i % 5 === 4) stall(b, i, wi, hue)
      else { face(b, i, -wi, wi, S, high, G0, hue); paint(b, i, face, G0, 1, 0, wi); face(b, i, -wi * 0.55, wi * 0.55, 1.65, 2.8, G0 + 0.03, RED); face(b, i, -wi * 0.55 + 0.1, wi * 0.55 - 0.1, 1.75, 2.7, G0 + 0.055, 0xf3dcb0) }
      if (way) { lidded(b, i, -wo, wo, 4.62, G0, G1, PALE, 0.85, 0.85, 0.85, 0.85); for (const u of [0, 1]) for (let q = 0; q < 4; q++) { const [t, y] = VAULT[q], [e, Y] = VAULT[q + 1], p = [at(i, u, y, t), at(i, u, Y, e), at(i, u, 4.63, e), at(i, u, 4.63, t)]; b.quad(...(u ? p : [p[1], p[0], p[3], p[2]]), PLASTER) } }
      else for (let q = 0; q < 4; q++) { const [t, y] = VAULT[q], [e, Y] = VAULT[q + 1]; b.quad(at(i, 0, y, t), at(i, 1, y, t), at(i, 1, Y, e), at(i, 0, Y, e), hue, 0.88, 0.88, 0.88, 0.88); if (i % 4 === 1) { const v = 0.12; b.quad(at(i, 0, y - 0.05, t), at(i, v, y - 0.05, t), at(i, v, Y - 0.05, e), at(i, 0, Y - 0.05, e), RED) } }
      // ends: the last bay by the gates, and where the seats Lucius can climb to cut the gallery off
      for (const [u, shutOff] of [[0, i === 0 || inHigh(i - 1)], [1, i === N - 1 || inHigh(i + 1)]]) if (shutOff) { const p = (t, y, e = 0) => { const w = wide(i, t); return at(i, u ? 1 - e / w : e / w, y, t) }, q = (t, e, y, Y, c, d) => { const a = [p(t, y, d), p(e, y, d), p(e, Y, d), p(t, Y, d)]; b.quad(...(u ? a : [a[1], a[0], a[3], a[2]]), c) }; q(G0, G1, S, 4.62, HONEY, 0); q(G0 + 0.5, G1 - 0.5, S, 2.95, PALE, 0.05); q(G0 + 0.68, 11.62, S, 2.8, 0x8c4b2a, 0.09); q(11.68, G1 - 0.68, S, 2.8, 0x9b5530, 0.09); for (const y of [0.7, 2.1]) q(G0 + 0.68, G1 - 0.68, y, y + 0.14, P.iron, 0.12) }
      if (i % 2 === 0) { const p = at(i, 0, 0, G0 + 0.02); if (!inHigh(i - 1) && i !== ARCH + 1) torch(b, p[0], 2.55, p[2], yawE(i), { power: 4.6, halo: i % 4 ? 0 : 0.8 }) }
      if (kind === 'latrine') toilets(b, i)
      if (kind === 'shop') streetRoom(b, i, kind, true)
    })
  }
}
function overLunette(b, i, half, crown, t, n = 6, inward = false) { const sp = crown - half; for (let k = 0; k < n; k++) { const a = pi - (pi * k) / n, c = pi - (pi * (k + 1)) / n, x = cos(a) * half, X = cos(c) * half, p = [off(i, x, sp + sin(a) * half, t), off(i, X, sp + sin(c) * half, t), off(i, X, crown, t), off(i, x, crown, t)]; b.quad(...(inward ? [p[1], p[0], p[3], p[2]] : p), PLASTER) } }
function frieze(b, i) { // a small painted chariot on the panel
  const p = off(i, 0, 1.85, G1 - 0.09), c = HUES[(i >> 1) % 4], s = i % 12 ? 1 : -1
  b.at(p[0], p[1], p[2], () => {
    const f = (h, ...p) => { const P = p.map(([x, y]) => [s * x, y, 0.004]); b.quad(...(s > 0 ? P : P.reverse()), h) }, H = 0xf3dcb0 // running towards s
    f(H, [0.02, 0.36], [0.52, 0.36], [0.55, 0.56], [0, 0.54]); f(H, [0.42, 0.48], [0.56, 0.46], [0.78, 0.74], [0.66, 0.8]); f(H, [0.7, 0.68], [0.92, 0.58], [0.95, 0.66], [0.72, 0.8]) // body, neck, head
    f(H, [0.5, 0.36], [0.56, 0.42], [0.86, 0.24], [0.82, 0.2]); f(H, [0.42, 0.36], [0.5, 0.36], [0.68, 0.12], [0.63, 0.1]); f(H, [-0.24, 0.14], [-0.2, 0.1], [0.12, 0.38], [0.02, 0.44]); f(H, [-0.08, 0.06], [-0.03, 0.04], [0.18, 0.36], [0.08, 0.38]); f(H, [-0.3, 0.56], [-0.28, 0.5], [0.04, 0.46], [0.02, 0.54])
    f(c, [-0.86, 0.26], [-0.42, 0.26], [-0.38, 0.52], [-0.84, 0.44]); f(c, [-0.7, 0.46], [-0.52, 0.46], [-0.46, 0.78], [-0.62, 0.8]); f(H, [-0.56, 0.8], [-0.44, 0.78], [-0.42, 0.9], [-0.54, 0.92]); f(H, [-0.5, 0.66], [-0.5, 0.62], [0.6, 0.56], [0.6, 0.58]); b.at(s * -0.62, 0.2, 0.012, () => b.relief(range(8).map((k) => [cos((k * tau) / 8) * 0.16, sin((k * tau) / 8) * 0.16]), 0.01, 0xd9963c))
  }, facing(i) + pi)
}
function stall(b, i, wi, hue) { // a table in a recess under the seats: bets, cushions, hot food, a fortune
  const w = min(1.45, wi - 0.35), d = G0 - 0.95, what = i === 39 ? 0 : (i / 5) | 0, c = [WINE, TEAL, 0xc7722c, NAVY][what % 4], yaw = facing(i), thing = (o, y, t, fn) => { const p = off(i, o, y, t); b.at(p[0], p[1], p[2], fn, yaw) }
  face(b, i, -wi, -w, S, 3.35, G0, hue); face(b, i, w, wi, S, 3.35, G0, hue); face(b, i, -w, w, 2.9, 3.35, G0, hue); paint(b, i, face, G0, 1, w, wi)
  for (const s of [-1, 1]) cheek(b, i, s * w, d, G0, S, 2.9, HONEY, { k: [0.7, 1, 1, 0.7] }); lidded(b, i, -w, w, 2.9, d, G0, SHADE); face(b, i, -w, w, S, 2.9, d, 0xc98a58, 0.8, 0.8, 0.7, 0.7); flat(b, i, -w, w, S + 0.01, d, G0, DEEP)
  thing(0, S, G0 - 0.42, () => { b.box(0, 0, 0, 2 * w - 0.2, 0.86, 0.6, c, 'fblr'); b.box(0, 0.86, 0, 2 * w - 0.1, 0.1, 0.72, MARBLE, 'fblrt') })
  if (what % 4 === 0) { HUES.forEach((h, k) => { thing(-0.75 + k * 0.5, 1.12, G0 - 0.4, () => b.lathe([[0.15, 0], [0.13, 0.22], [0, 0.22]], 6, h)); thing(-0.72 + k * 0.48, 1.85, d + 0.05, () => { b.quad([-0.19, 0, 0], [0.19, 0, 0], [0.19, 0.75, 0], [-0.19, 0.75, 0], h); for (let q = 0; q < 4; q++) b.quad([-0.12, 0.12 + q * 0.15, 0.03], [0.12 - (q % 2) * 0.08, 0.12 + q * 0.15, 0.03], [0.12 - (q % 2) * 0.08, 0.17 + q * 0.15, 0.03], [-0.12, 0.17 + q * 0.15, 0.03], DARK) }) }) } // odds on four boards
  else if (what % 4 === 1) for (let k = 0; k < 5; k++) thing(-0.9 + k * 0.45, 1.12, G0 - 0.42, () => b.box(0, 0, 0, 0.4, 0.14 * (1 + (k % 3)), 0.44, [RED, SAFFRON, 0xf3dcb0, TEAL, WINE][k], 'flrt'))
  else if (what % 4 === 2) for (const x of [-0.7, 0, 0.7]) thing(x, 1.12, G0 - 0.42, () => { b.lathe([[0.16, 0], [0.24, 0.16], [0.2, 0.3], [0, 0.26]], 7, [P.clay, P.clay, 0x7a3a22]); lit(b, 1, () => b.quad([-0.06, 0.05, 0.22], [0.06, 0.05, 0.22], [0.04, 0.13, 0.24], [-0.04, 0.13, 0.24], C.ember)) })
  else { thing(0, 1.12, G0 - 0.42, () => b.blob(0, 0.18, 0, 0.18, 0.18, 0.18, 0xbfe0e4, 7)); for (const [x, y] of [[-0.8, 2.2], [0.1, 2.5], [0.7, 2.0]]) thing(x, y, d + 0.05, () => b.relief(range(8).map((k) => { const q = k % 2 ? 0.07 : 0.17; return [cos((k * tau) / 8) * q, sin((k * tau) / 8) * q] }), 0.02, GILT)) }
  thing(w - 0.25, 2.45, G0 - 0.3, () => { b.box(0, 0.05, 0, 0.03, 0.4, 0.03, C.bronze, 'fblr'); b.lathe([[0.12, -0.08], [0.14, 0], [0, 0.06]], 5, C.bronze); lit(b, 1.6, () => b.lathe([[0.05, 0.02], [0, 0.2]], 4, C.flame)) }); lamp(b, ...off(i, w - 0.25, 2.45, G0 - 0.2), 3.4, 0.7)
}
// The dark way from the gallery to the open cut before the track.
function vaultWay(b, i, h, t0, t1, floorY, spring, n = 8, bands = 3) { // it narrows by two centimetres and runs on past the wall of the open cut, so no light shows between them
  const H = (t) => h - (0.02 * (t0 - t)) / (t0 - t1)
  for (let j = 0; j < bands; j++) {
    const t = t0 + ((t1 - t0) * j) / bands, e = t0 + ((t1 - t0) * (j + 1)) / bands, c = j % 2 ? PLASTER : 0xeccfa0, ya = floorY(t), yb = floorY(e)
    for (const s of [-1, 1]) for (const [lo, hi, col] of [[-0.1, 1.1, WINE], [1.1, 1.21, SAFFRON], [1.21, spring, c]]) { const q = [off(i, s * H(e), yb + lo, e), off(i, s * H(t), ya + lo, t), off(i, s * H(t), ya + hi, t), off(i, s * H(e), yb + hi, e)]; b.quad(...(s < 0 ? [q[1], q[0], q[3], q[2]] : q), col) }
    for (let k = 0; k < n; k++) { const a = (pi * k) / n, q = (pi * (k + 1)) / n, F = (g, t, y) => off(i, cos(g) * H(t), y + spring + sin(g) * H(t), t); b.quad(F(a, e, yb), F(a, t, ya), F(q, t, ya), F(q, e, yb), (k + j) % 2 ? c : HONEY, 0.8, 0.8, 0.8, 0.8) }
  }
}
function passage(b, i) {
  vaultWay(b, i, WAY, G0, OPEN - 0.11, () => S, 4.2 - WAY - S); flat(b, i, -WAY, WAY, S, OPEN, G0, 0xd9b98a)
  for (const s of [-1, 1]) { const p = off(i, s * WAY, 2.5, 8.8); torch(b, p[0], p[1], p[2], facing(i) - s * pi / 2, { power: 4, halo: 0.7 }) }
}
function climb(b, i) {
  const sp = (t) => 1.7, h = 1.4, y = climbY; vaultWay(b, i, h, G0, OPEN - 0.11, y, 1.6, 6, 4); stairs(b, i, h, 9.6, B.t, S, Y1, 17, OPEN, false); flat(b, i, -h, h, S, 9.6, G0, 0xd9b98a)
  // the wall between the gallery's low arch and the vault behind it
  for (let k = 0; k < 6; k++) { const a = (pi * k) / 6, q = (pi * (k + 1)) / 6, L = (g) => off(i, cos(g) * h, S + 1.6 + sin(g) * h, G0 - 0.01), U = (g) => off(i, cos(g) * h, 3.25 - h + sin(g) * h, G0 - 0.01); b.both(() => b.quad(L(a), L(q), U(q), U(a), HONEY)) }
  for (const e of [-1, 1]) { const p = off(i, e * (h - 0.03), y(8.9) + 1.75, 8.9); b.at(p[0], p[1], p[2], () => { b.quad([-0.17, -0.12, 0], [0.17, -0.12, 0], [0.17, 0.42, 0], [-0.17, 0.42, 0], DARK); b.box(0, -0.14, 0.05, 0.3, 0.09, 0.12, C.bronze, 'flrtd'); lit(b, 1.7, () => b.lathe([[0.05, -0.05], [0.055, 0.06], [0, 0.26]], 4, [C.ember, C.flame])) }, facing(i) - (e * pi) / 2, [1, 1, 0.8]); const q = off(i, e * (h - 0.25), y(8.9) + 1.9, 8.9); lamp(b, ...q, 2.4, 0.5) } // flat against the wall, clear of heads
}
function toilets(b, i) { // a small latrine: marble benches along both sides over running water, a basin at the back
  const g = 1.72, t0 = RM + 0.02, t1 = T - 0.76, yaw = facing(i)
  flat(b, i, -g, g, S, t0, t1, 0xcfd6cc); lidded(b, i, -g, g, 3.6, t0, t1, PALE, 0.8, 0.8, 0.8, 0.8); back(b, i, -g, g, S, 3.6, t1, 0xe7d8b8); back(b, i, -g, g, S, 1.5, t1 - 0.03, 0x3f7f63); for (const s of [-1, 1]) { cheek(b, i, s * g, t0, t1, S, 3.6, 0xe7d8b8); cheek(b, i, s * (g - 0.03), t0, t1, 1.0, 1.7, 0x3f7f63); face(b, i, s < 0 ? -g : 1.3, s < 0 ? -1.3 : g, S, 3.6, t0, PLASTER) } face(b, i, -g, g, 3.1, 3.6, t0 + 0.015, PLASTER)
  for (const s of [-1, 1]) {
    const inn = s * (g - 0.62); cheek(b, i, inn, t0 + 0.1, t1, S, 0.62, MARBLE, {}); { const l = s < 0 ? -g : g - 0.66, r = s < 0 ? -g + 0.66 : g; flat(b, i, l, r, 0.66, t0 + 0.1, t1, MARBLE); back(b, i, l, r, S, 0.66, t0 + 0.1, MARBLE) }
    for (let k = 0; k < 3; k++) { const t = t0 + 0.7 + k * 0.92, p = off(i, s * (g - 0.32), 0.68, t); b.at(p[0], p[1], p[2], () => { b.quad([-0.14, 0, 0.17], [0.14, 0, 0.17], [0.14, 0, -0.17], [-0.14, 0, -0.17], DARK) }, yaw); const q = off(i, s * (g - 0.605), 0.2, t); b.at(q[0], q[1], q[2], () => b.quad([-0.1, 0, 0], [0.1, 0, 0], [0.1, 0.34, 0], [-0.1, 0.34, 0], DARK), yaw - s * pi / 2) }
  }
  const p = off(i, 0, S, t1 - 0.35); b.at(p[0], p[1], p[2], () => { b.lathe([[0.2, 0], [0.12, 0.2], [0.12, 0.55], [0.36, 0.75], [0.3, 0.76, 0.7]], 7, MARBLE); b.lathe([[0.3, 0.72], [0, 0.72]], 7, 0x3fa3b5) }, yaw)
  const q = off(i, 0, 2.7, t1); torch(b, q[0], q[1], q[2], yaw + pi, { power: 4, halo: 0.7 })
}
// ---------------------------------------------------------------------------------------------- the starting gates
const gyaw = (a) => pi / 2 + a
function gates(b) {
  const near = b.level === 2, { cuts, p, r, back: rb } = gate, D = rb - r, yR = 7.0
  const seg = (a, c, q, y, q2, y2, col, out = false, ...k) => { const f = (g, q, y) => { const [x, z] = p(g, q); return [x, y, z] }; b.quad(...(out ? [f(a, q, y), f(c, q, y), f(c, q2, y2), f(a, q2, y2)] : [f(c, q, y), f(a, q, y), f(a, q2, y2), f(c, q2, y2)]), col, ...k) } // arcs seen from the track (or, with out, from behind)
  for (let k = 0; k < 13; k++) {
    const a = cuts[k], c = cuts[k + 1], m = (a + c) / 2, mid = k === 6, w = (c - a) * r / 2, [x, z] = p(m, r), hue = mid ? null : HUES[(k > 6 ? k - 1 : k) % 4]
    if (!near) {
      const hole = (h, y, Y, z) => lit(b, 0.12, () => { b.quad([-h, 0, z], [h, 0, z], [h, y, z], [-h, y, z], 0x3a2218); b.quad([-h, y, z], [h, y, z], [h * 0.5, Y, z], [-h * 0.5, Y, z], 0x3a2218) })
      if (!mid) { seg(a, c, r, 0, r, 4.6, MARBLE); b.at(x, 0, z, () => hole(gate.open, 2.4, 3.6, 0.08), gyaw(m)); seg(a, c, r + 2.6, 4.6, r + 2.6, yR, WARM); seg(a, c, r + 0.3, 6.4, r + 3.4, yR + 0.8, C.tiles[k % 4]); seg(a, c, r - 0.05, 4.4, r - 0.05, 4.75, NAVY) } else b.at(x, 0, z, () => {
        const h = gate.half, W2 = (w * rb) / r + 0.05, Q = (x0, x1, y0, y1, z, c) => b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c), wall = (c, W2) => { Q(-W2, -h, 0, 5, 0, c); Q(h, W2, 0, 5, 0, c); Q(-h, h, 4.15, 5, 0, c); for (const s of [-1, 1]) b.both(() => b.tri([s * h, 2.6, 0], [s * h, 4.15, 0], [s * h * 0.4, 4.15, 0], c)) } // open: one looks right through
        wall(MARBLE, w); b.at(0, 0, -D, () => wall(ROSE, W2), pi); for (const s of [-1, 1]) b.quad(...(s > 0 ? [[h, 0, -D], [h, 0, 0], [h, 4.15, 0], [h, 4.15, -D]] : [[-h, 0, 0], [-h, 0, -D], [-h, 4.15, -D], [-h, 4.15, 0]]), HONEY, 0.8, 0.8, 0.8, 0.8); b.quad([-h, 4.15, 0], [h, 4.15, 0], [h, 4.15, -D], [-h, 4.15, -D], HONEY, 0.7, 0.7, 0.7, 0.7); b.quad([-w, 5, 0], [w, 5, 0], [W2, 5, -D], [-W2, 5, -D], STONE)
        b.box(0, 5, -1.8, 4.1, 3.4, 3.4, WINE, 'fblr'); b.tri([-2.4, 8.4, 0.1], [2.4, 8.4, 0.1], [0, 9.9, 0.1], NAVY); for (const s of [-1, 1]) b.quad(...(s > 0 ? [[2.4, 8.4, 0.2], [2.4, 8.4, -3.7], [0, 9.95, -3.7], [0, 9.95, 0.2]] : [[-2.4, 8.4, -3.7], [-2.4, 8.4, 0.2], [0, 9.95, 0.2], [0, 9.95, -3.7]]), GILT) }, gyaw(m))
      if (!mid) seg(a, c, rb, 0, rb, yR + 0.6, ROSE, true); if (mid) continue; seg(a, c, r, 4.6, r + 2.6, 4.6, STONE); seg(a, c, r + 3.4, yR + 0.8, rb, yR + 0.6, C.tiles[(k + 1) % 4]); continue
    }
    b.at(x, 0, z, () => {
      const f = (l, r, y, Y, z, c, ...q) => b.quad([l, y, z], [r, y, z], [r, Y, z], [l, Y, z], c, ...q), W = (l, r, y, Y, z, c, ...q) => b.quad([r, y, z], [l, y, z], [l, Y, z], [r, Y, z], c, ...q)
      const h = mid ? gate.half : gate.open, crown = mid ? 4.15 : 3.6, front = faceTo(0, 0, 0), wR = (c - a) * rb / 2, deep = mid ? D : 4.1
      overArch(b, front, h, crown - h, h, 4.35, MARBLE, { n: 6 }); wedges(b, front, h, mid ? 0.35 : 0.24, crown - h, mid ? RED : M.ivory, { n: 9, h: 0.06, other: mid ? M.ivory : M.shade }); for (const s of [-1, 1]) f(min(s * h, s * w), max(s * h, s * w), 0, 4.35, 0, MARBLE, 0.9, 0.9)
      for (const s of [-1, 1]) { const q = [[s * h, 0, -deep], [s * h, 0, 0], [s * h, crown - h, 0], [s * h, crown - h, -deep]]; b.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), HONEY, 0.7, 1, 1, 0.7) }
      for (let q = 0; q < 6; q++) { const u = (pi * q) / 6, v = (pi * (q + 1)) / 6, F = (g, z) => [cos(g) * h, crown - h + sin(g) * h, z]; b.quad(F(u, 0), F(v, 0), F(v, -deep), F(u, -deep), HONEY, 0.85, 0.85, 0.6, 0.6) }
      b.quad([-h, S + 0.012, 0.3], [h, S + 0.012, 0.3], [h, S + 0.012, -deep], [-h, S + 0.012, -deep], 0xd0a874)
      if (!mid) { f(-h, h, 0, crown, -deep, 0x8f5438, 0.8, 0.8, 0.6, 0.6); f(-0.75, 0.75, S, 2.6, -deep + 0.04, 0x5a3524); f(-0.03, 0.03, S, 2.6, -deep + 0.07, P.iron)
        for (const s of [-1, 1]) b.at(s * h, S, 0.02, () => b.both(() => { const L = (u, y, U, Y, c, o = 0) => b.quad([0, y, u], [0, y, U], [0, Y, U], [0, Y, u], c); L(0, 0.05, 1.0, 1.05, hue); L(0, 1.05, 1.0, 1.17, GILT); L(0, 2.2, 1.0, 2.34, hue); for (const u of [0, 0.29, 0.58, 0.88]) L(u, 1.17, u + 0.1, 2.2, 0x8a5a34) }), 0) } // doors flung open towards the track
      else b.at(0, 0, -D, () => { overArch(b, front, h, crown - h, h, 5, ROSE, { n: 6 }); wedges(b, front, h, 0.35, crown - h, RED, { n: 9, h: 0.06, other: M.ivory }); for (const s of [-1, 1]) b.quad([min(s * h, s * (wR + 0.06)), 0, 0], [max(s * h, s * (wR + 0.06)), 0, 0], [max(s * h, s * (wR + 0.06)), 5, 0], [min(s * h, s * (wR + 0.06)), 5, 0], ROSE, 0.9, 0.9) }, pi) // the same arch in the wall behind
      // rear wall
      if (!mid) { const z = -(rb * cos((c - a) / 2) - r); W(-wR, wR, 0, yR + 0.55, -D + 0.02, ROSE, 0.9, 0.9); W(-0.85, 0.85, 0.1, 2.75, -D - 0.03, 0x8c4b2a); W(-1.02, 1.02, 2.75, 2.98, -D - 0.06, PALE); W(-0.03, 0.03, 0.1, 2.75, -D - 0.06, P.iron); lit(b, 1.4, () => W(-0.4, 0.4, 5.1, 6.1, -D - 0.03, DARK)); W(-0.55, 0.55, 6.1, 6.28, -D - 0.06, PALE); W(-0.55, 0.55, 4.94, 5.1, -D - 0.06, PALE) }
    }, gyaw(m))
    // beam, terrace, its lattice, and the tiled roof on posts
    seg(a, c, r, 4.35, r - 0.12, 4.4, MARBLE, false, 0.7, 0.7); seg(a, c, r - 0.12, 4.4, r - 0.12, 4.75, mid ? RED : NAVY); seg(a, c, r - 0.12, 4.75, r - 0.22, 4.85, PALE); seg(a, c, r - 0.22, 4.85, r - 0.22, 5.0, PALE); seg(a, c, r - 0.22, 5.0, r + 3, 5.0, 0xe0c090); seg(a, c, rb + 0.0, 4.6, rb + 0.14, 4.75, PALE, true); seg(a, c, rb + 0.14, 4.75, rb + 0.14, 4.9, PALE, true)
    if (!mid) {
      b.both(() => { seg(a, c, r - 0.1, 5.85, r - 0.1, 5.98, GILT); for (let q = 0; q < 4; q++) { const g = a + ((c - a) * (q + 0.5)) / 4, e = 0.0011; seg(g - e, g + e, r - 0.1, 5.0, r - 0.1, 5.85, 0x8a5a34) } })
      seg(a, c, r + 3, 5.0, r + 3, yR + 0.55, WARM, false, 0.8, 0.8); seg(a, c, r + 2.97, 5.0, r + 2.97, 5.9, WINE)
      const n = 3; for (let q = 0; q < n; q++) { const g = a + ((c - a) * q) / n, e = a + ((c - a) * (q + 1)) / n, m2 = (g + e) / 2, d = (e - g) * 0.16, col = b.jit(C.tiles[(q + k) % 4], 0.06); for (const [q0, y0, q1, y1, o] of [[r + 0.2, 7.0, r + 3.5, yR + 1.15, false], [r + 3.5, yR + 1.15, rb + 0.14, yR + 0.55, false]]) { seg(g, e, q0, y0, q1, y1, col, o); seg(m2 - d, m2, q0, y0 + 0.02, q1, y1 + 0.02, col, o, 0.7, 0.7, 0.7, 0.7); seg(m2 - d, m2 + d, q0, y0 + 0.13, q1, y1 + 0.13, col, o) } }
      seg(a, c, r + 3, yR + 0.95, r + 0.2, 6.88, WOOD); seg(a, c, r + 0.2, 6.86, r + 0.2, 7.05, 0xc55230)
      seg(a, c, rb + 0.02, yR + 0.2, rb + 0.14, yR + 0.4, PALE, true); seg(a, c, rb + 0.14, yR + 0.4, rb + 0.14, yR + 0.55, PALE, true)
    }
  }
  if (!near) return towerPair(b)
  for (let k = 0; k <= 13; k++) { const a = cuts[k], [x, z] = p(a, r - 0.3), [X, Z] = p(a, r + 0.35); b.at(x, S, z, () => herm(b, 3.3, { w: 0.3 }), gyaw(a)); if (k && k < 13) b.at(X, 5.0, Z, () => { b.box(0, 0, 0, 0.24, 1.85, 0.24, RED, 'fblr'); b.box(0, 1.6, 0, 0.5, 0.28, 0.3, SAFFRON, 'fblrd') }, gyaw(a)); if (k % 2) { const [u, v] = p(a, r); torch(b, u, 3.72, v, gyaw(a), { power: 4, halo: 0.7 }) } }
  // the giver of the games sits over the middle gate
  { const [x, z] = p(gate.middle, r); b.at(x, 0, z, () => {
    const W = 2.06, y0 = 5.0, y1 = 8.0, d = 3.4, m = faceTo(0, 0.0, 0)
    for (const s of [-1, 1]) for (const z of [0.0, -d]) b.at(s * (W - 0.25), y0, z - 0.1, () => column(b, { h: y1 - y0, r: 0.2, shaft: M.pavonazzetto, white: MARBLE, acanthus: GILT, slim: true, fluted: false }))
    b.box(0, y1, -d / 2 - 0.1, 2 * W + 0.2, 0.55, d + 0.7, 0x8f3440, 'fblrd'); b.box(0, y1 + 0.55, -d / 2 - 0.1, 2 * W + 0.5, 0.18, d + 0.95, GILT, 'fblrd')
    const Y = y1 + 0.73, e = W + 0.25, zf = 0.38, zb = -d - 0.58, ap = Y + 1.5; b.tri([-e, Y, zf], [e, Y, zf], [0, ap, zf], NAVY); b.tri([e, Y, zb], [-e, Y, zb], [0, ap, zb], NAVY); for (const s of [-1, 1]) b.quad(...(s > 0 ? [[e + 0.1, Y - 0.05, zf + 0.12], [e + 0.1, Y - 0.05, zb - 0.12], [0, ap + 0.12, zb - 0.12], [0, ap + 0.12, zf + 0.12]] : [[-e - 0.1, Y - 0.05, zb - 0.12], [-e - 0.1, Y - 0.05, zf + 0.12], [0, ap + 0.12, zf + 0.12], [0, ap + 0.12, zb - 0.12]]), GILT)
    b.at(0, Y + 0.55, zf + 0.02, () => b.relief(range(9).map((k) => [cos((k * tau) / 9) * 0.4, sin((k * tau) / 9) * 0.4]), 0.1, GILT, 0.6)); b.box(0, y0 + 0.02, 0.05, 2 * W - 0.7, 0.75, 0.12, MARBLE, 'fbt'); b.quad([-1.5, y0 - 0.1, 0.24], [1.5, y0 - 0.1, 0.24], [1.5, y0 + 0.74, 0.14], [-1.5, y0 + 0.74, 0.14], [1.14, 1.12, 1.04], 0.85, 0.85) // the white cloth, ready on the rail
    b.at(0, y0, -1.3, () => { b.box(0, 0, 0, 1.7, 0.3, 1.3, WOOD); b.box(0, 0.3, -0.3, 0.8, 0.45, 0.5, GILT); b.box(0, 0.75, -0.3, 0.76, 0.1, 0.5, RED) }); b.quad([W, y0, -d - 0.1], [-W, y0, -d - 0.1], [-W, y1, -d - 0.1], [W, y1, -d - 0.1], WARM); b.quad([-W, y0, -d - 0.05], [W, y0, -d - 0.05], [W, y1, -d - 0.05], [-W, y1, -d - 0.05], WINE)
    b.quad([-W - 0.3, 5.0, -d - 0.1], [W + 0.3, 5.0, -d - 0.1], [W + 0.4, 5.0, -D], [-W - 0.4, 5.0, -D], STONE)
  }, gyaw(gate.middle)); { const [x, z] = p(gate.middle, r + 1); b.at(x, 0, z, () => { b.box(0, 7.3, 0, 0.03, 0.7, 0.03, C.bronze, 'fl'); b.lathe([[0.2, 7.1], [0.24, 7.26]], 6, C.bronze); lit(b, 1.6, () => b.lathe([[0.1, 7.2], [0, 7.55]], 4, C.flame)) }); lamp(b, x, 7.3, z, 6, 0.9) } }
  const [mx, mz] = p(gate.middle, r + 3.2); lamp(b, mx, 3.0, mz, 4, 0)
  towerPair(b)
}
function towerPair(b) {
  const near = b.level === 2, top = 9.7
  for (const [k, q] of towers.entries()) b.at(q.x, 0, q.z, () => {
    b.box(0, 0, 0, q.w, top, q.d, 0xe8c79c, near ? 'fblrt' : 'fblrt'); if (!near) { b.box(0, top - 0.5, 0, q.w + 0.16, 0.54, q.d + 0.16, PALE, 'fblrt'); for (const e of [-1, 1]) b.both(() => { for (const [o, h] of [[-0.36, 0.14], [0, 0.14], [0.36, 0.14]]) { b.quad([(o - h) * q.w, top, (e * q.d) / 2 - e * 0.3], [(o + h) * q.w, top, (e * q.d) / 2 - e * 0.3], [(o + h) * q.w, top + 0.9, (e * q.d) / 2 - e * 0.3], [(o - h) * q.w, top + 0.9, (e * q.d) / 2 - e * 0.3], 0xe0bd90); b.quad([(e * q.w) / 2 - e * 0.3, top, (o - h) * q.d], [(e * q.w) / 2 - e * 0.3, top, (o + h) * q.d], [(e * q.w) / 2 - e * 0.3, top + 0.9, (o + h) * q.d], [(e * q.w) / 2 - e * 0.3, top + 0.9, (o - h) * q.d], 0xe0bd90) } }); return }
    b.frame([[0, 0, 0.8], [0.1, 0], [0.1, 1.0], [0, 1.1]], -q.w / 2, q.w / 2, -q.d / 2, q.d / 2, [DEEP, DEEP, PALE], 9); for (const y of [4.6, top - 0.4]) b.frame([[0, y - 0.1, 0.7], [0.12, y, 0.8], [0.14, y + 0.3], [0, y + 0.34]], -q.w / 2, q.w / 2, -q.d / 2, q.d / 2, PALE, 9)
    for (const yaw of [0, pi / 2, pi, -pi / 2]) b.at(0, 0, 0, () => { const z = (yaw % pi ? q.w : q.d) / 2, f = (x, y, w, h, o, c) => b.quad([x - w / 2, y, z + o], [x + w / 2, y, z + o], [x + w / 2, y + h, z + o], [x - w / 2, y + h, z + o], c); for (const x of [-1.9, 0, 1.9]) { f(x, 5.7, 1.25, 2.25, 0.03, PALE); lit(b, x ? 1.3 : 0, () => f(x, 5.85, 0.95, 1.95, 0.06, x ? DARK : RED)) } f(0, 1.6, 2.0, 2.4, 0.03, PALE); f(0, 1.75, 1.7, 2.1, 0.06, k ? TEAL : RED); b.at(0, 2.8, z + 0.07, () => b.relief(range(10).map((j) => [cos((j * tau) / 10) * 0.62, sin((j * tau) / 10) * 0.62]), 0.12, GILT, 0.6)) }, yaw)
    const w = q.w / 2 - 0.3, d = q.d / 2 - 0.3; for (const [x, z, X, Z] of [[-w, d, w, d], [w, -d, -w, -d]]) merlons(b, x, z, X, z, top, 0xe8c79c, { w: 0.9, gap: 0.65, h: 0.9, t: 0.5 }); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) b.box(s * w, top, (j - 1) * 1.55, 0.5, 0.9, 0.9, 0xe8c79c)
  })
  for (const q of links) { b.box(q.x, 0, q.z, q.w, 6.2, q.d, 0xe4bd90, 'fblrt'); b.box(q.x, 5.8, q.z, q.w + 0.1, 0.43, q.d + 0.16, PALE, 'fbt') }
}
// ---------------------------------------------------------------------------------------------- the barrier
const { x0: BX0, x1: BX1, half: BH, high: BY, gap: GAP } = size.barrier
function barrier(west) {
  return (b) => {
    const a = west ? BX0 : Q.obelisk, z = west ? Q.obelisk : BX1, near = b.level === 2, y = BY + S, h = BH - 0.08, n = near ? round((z - a) / 3.2) : 6
    for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
      const p = a + ((z - a) * k) / n, q = a + ((z - a) * (k + 1)) / n, f = (l, r, y0, y1, o, o1, c, ...e) => b.quad(...(s > 0 ? [[l, y0, h + o], [r, y0, h + o], [r, y1, h + o1], [l, y1, h + o1]] : [[r, y0, -h - o], [l, y0, -h - o], [l, y1, -h - o1], [r, y1, -h - o1]]), c, ...e)
      if (!near) { f(p, q, 0, y, 0, 0, k % 2 ? 0xd9b9a0 : MARBLE); continue }
      f(p, q, 0, 0.42, 0.0, 0.0, DEEP); f(p, q, 0.42, y - 0.14, -0.06, -0.06, MARBLE); f(p + 0.25, q - 0.25, 0.5, y - 0.24, -0.03, -0.03, [M.porphyry, M.giallo, M.serpentine][k % 3]); f(p, q, y - 0.14, y - 0.02, -0.06, 0.06, PALE)
    }
    b.quad([a, y, h + 0.06], [z, y, h + 0.06], [z, y, -h - 0.06], [a, y, -h - 0.06], 0xe9d6b4); const e = west ? a : z, sx = west ? -1 : 1; b.quad(...[[e, 0, sx * h], [e, 0, -sx * h], [e, y, -sx * h], [e, y, sx * h]], MARBLE)
    const has = (x) => (west ? x < Q.obelisk : x >= Q.obelisk), put = (x, fn, zz = 0, yaw = 0) => has(x) && b.at(x, y, zz, fn, yaw)
    for (const [p, q] of Q.basins) if (has(p)) pool(b, p, q, -2.6, 2.6, y, { jets: 3 })
    put(Q.obelisk + 0.01, () => obelisk(b, 14.3)); put(Q.cybele, () => { b.box(0, 0, 0, 4.4, 1.3, 1.9, MARBLE, 'fblrt'); if (near) b.box(0, 0.35, 0, 3.8, 0.6, 1.97, M.porphyry, 'fb'); b.at(0, 1.3, 0, () => cybele(b), 0, 1.15) }) // the goddess looks towards the temple side of the seats across +z
    put(Q.eggs, () => eggs(b), 0, pi / 2 - pi / 2); put(Q.dolphins, () => dolphins(b))
    for (const x of Q.victory) put(x, () => victoryColumn(b, 8.6, { shaft: x < 0 ? M.cipollino : M.pinkGranite }), 0, x < 0 ? 0.5 : pi + 0.4)
    ;[[-1.9, 'lady', 0xd8a04a], [0, 'lady', 0x6f8a3c], [1.9, 'lady', 0xb8432f]].forEach(([o, w, c], k) => put(Q.goddesses + o * 1.5, () => { if (!near) return b.box(0, 0, 0, 0.6, 5.6, 0.6, M.luna, 'fblr'); b.box(0, 0, 0, 1, 0.4, 1, PALE); b.lathe([[0.34, 0.4, 0.8], [0.26, 0.62], [0.23, 3.2], [0.44, 3.5], [0.44, 3.62], [0, 3.62]], 7, [M.luna, M.giallo, M.luna, M.luna, M.luna]); b.at(0, 3.62, 0, () => figure(b, w, { stone: M.luna, robe: c, cloak: M.ivory, spear: false }), 0, 1.9) }, 0, k === 1 ? 0 : pi)) // Sessia, Messia and Tutulina on their columns
    Q.shrines.forEach((x, k) => put(x, () => aedicula(b, 3, 4.6, k ? { wall: PURPLE, robe: 0xe9b04a, roof: GILT } : { wall: 0x2f6f78, robe: M.ivory, god: 'king' }), 0, k ? 0.0 : pi))
    if (near) { for (const [x, s, w] of [[-65, 1, 'hero'], [-49, -1, 'toga'], [-22, 1, 'hero'], [4, -1, 'king'], [35, -1, 'hero'], [47, 1, 'king'], [74, -1, 'toga'], [87, 1, 'hero'], [118, 1, 'general']]) put(x, () => { b.box(0, 0, 0, 0.95, 0.8, 0.95, MARBLE); b.at(0, 0.8, 0, () => figure(b, w, { stone: w === 'hero' ? M.bronze : M.luna, robe: w === 'hero' ? GILT : M.ivory, metal: GILT, cloak: w === 'king' ? RED : M.shade }), 0, 2.2) }, s * 3.5, s > 0 ? 0 : pi)
      for (let x = -66; x < 122; x += 13.4) if (has(x)) { const s = round((x + 66) / 13.4) % 2 ? 1 : -1; b.at(x, y, s * 3.7, () => fire(b, 1.4)); lamp(b, x, y + 1.9, s * 3.7, 6.5, 1.3) } }
    // the turning post, across a gap that runners and grooms use
    const tx = west ? BX0 - GAP : BX1 + GAP; b.at(tx, S, 0, () => metae(b, BH, {}), sx * pi / 2); if (near) { for (const s of [-1, 1]) { b.at(tx + sx * 0.5, S + 1.45, s * 3.7, () => fire(b, 1.0), 0, 0.8); lamp(b, tx + sx * 0.5, S + 3.0, s * 3.7, 6, 1.2) } }
    if (!west) { // Consus under his stone lid, and Murcia's altar by the seats
      if (near) b.at(consus.x, S + 0.03, consus.z, () => { b.lathe([[1.2, 0], [1.1, 0.05], [0.86, 0.05]], 12, DEEP); b.lathe([[0.86, 0.02], [0, 0.02]], 12, 0x160c0a); b.at(0.68, 0.05, 0.72, () => { b.lathe([[0.95, 0], [0.95, 0.12], [0, 0.12]], 10, [0x9a8874, 0xb7a48c]); b.lathe([[0.42, 0.12], [0.36, 0.17], [0, 0.17]], 8, [C.bronze, GILT]) }) }) // somebody has pushed the lid aside
      b.at(murcia.x, S, murcia.z, () => (near ? (aedicula(b, 1.9, 3.0, { wall: 0x3f7f63, robe: 0xe58a9a, deep: 1.3 }), b.box(0, 0, 1.05, 0.8, 0.75, 0.5, MARBLE)) : b.box(0, 0, 0, 1.9, 2.7, 1.3, 0x3f7f63, 'fblrt')), pi)
    }
  }
}
// ---------------------------------------------------------------------------------------------- the sand
const side = (x) => (x > size.kink ? R : R - (size.kink - x) * 0.0819)
function sand(b) {
  const near = b.level === 2, xf = (z) => gate.cx - sqrt(gate.r ** 2 - (z - gate.cz) ** 2) + 0.0, nz = near ? 10 : 3, xs = near ? [-150, ...range(25).map((i) => -138.5 + i * 11.56)] : [-150, -60, 40, X1], hue = (v) => { const d = abs(v); return d < 0.26 ? 0xf0c88c : d < 0.45 ? 0xe5b777 : d < 0.65 ? 0xe9bd7e : d < 0.82 ? 0xecc285 : 0xf1cb90 }
  xs[xs.length - 1] = X1
  const zAt = (x, v) => (v < 0 ? v * R : v * side(x)), P1 = (i, v) => { const x = i < 0 ? null : xs[i]; if (x === null) { const z = v < 0 ? v * R : v * 14.7; return [xf(z), S, z] } return [x, S, zAt(x, v)] }
  for (let i = -1; i < xs.length - 1; i++) for (let j = 0; j < nz * 2; j++) { const v = -1 + j / nz, w = v + 1 / nz; b.quad(P1(i, w), P1(i + 1, w), P1(i + 1, v), P1(i, v), b.jit(hue((v + w) / 2), near ? 0.012 : 0)) }
  const na = near ? 16 : 6, rings = near ? [0, 7.2, 12, 16.8, 19.2, 24] : [0, 24]; for (let k = 0; k < na; k++) for (let j = 0; j < rings.length - 1; j++) { const a = (pi * k) / na, c = (pi * (k + 1)) / na, f = (a, r) => [X1 + r * sin(a), S, r * cos(a)], q = b.jit(hue((rings[j] + rings[j + 1]) / 48), near ? 0.012 : 0); j ? b.quad(f(a, rings[j]), f(a, rings[j + 1]), f(c, rings[j + 1]), f(c, rings[j]), q) : b.tri(f(a, 0), f(a, rings[1]), f(c, rings[1]), q) }
  // the finish: a white line before the judges, and the line the teams start along
  const line = (p, q, w, c, y = S + 0.04) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = hypot(dx, dz), nx = (-dz / l) * w / 2, nzz = (dx / l) * w / 2; b.quad([p[0] + nx, y, p[1] + nzz], [q[0] + nx, y, q[1] + nzz], [q[0] - nx, y, q[1] - nzz], [p[0] - nx, y, p[1] - nzz], c) }
  line([race.finish.x, 4.9], [race.finish.x, 23.4], 0.7, 0xfff6e2)
  if (!near) return
  for (let k = 0; k < 13; k++) line(gate.p(gate.cuts[k], gate.r - 8.6), gate.p(gate.cuts[k + 1], gate.r - 8.6), 0.3, 0xfff6e2)
  line([-150, 3.2], [-100, 1.8], 0.22, 0xfff6e2) // a line down the first stretch, to keep teams in their lanes
  // a gutter of stone slabs round the foot of the wall
  for (const [a, z] of [[0, ARCH], [ARCH + 1, N]]) run(b, a, z, [[-0.85, S + 0.035], [-0.14, S + 0.035]], [0xb9a283], { group: 2, vary: 0.05 })
  // wheel ruts: long strips along the lap, denser near the barrier and round the turning posts
  for (let k = 0; k < 17; k++) { const ln = k * 0.165 - 0.25, s0 = 456 * ((k * 0.618) % 1), n = 9; for (let q = 0; q < n; q++) { const [x, z] = race.lane(s0 + q * 7, ln), [X, Z] = race.lane(s0 + q * 7 + 7.2, ln), c = q === 0 || q === n - 1 ? 0xe0b070 : 0xcf9a5c; for (const e of [-0.6, 0.6]) { const a = atan2(X - x, Z - z), dx = cos(a) * e, dz = -sin(a) * e; line([x + dx, z + dz], [X + dx, Z + dz], 0.13, c, S + 0.02 + k * 0.0045) } } }
  // hoof marks in fours along the lanes, and the track hands' rakes and buckets, laid down while a race runs
  for (let k = 0; k < 120; k++) { const [x, z, a] = race.lane(456 * fleck(k, 11), fleck(k, 12) * 2.2), r = 0.11, d = [sin(a), cos(a)], n = [cos(a), -sin(a)], o = (fleck(k, 13) - 0.5) * 3; const q = (u, v) => [x + n[0] * (u + o) + d[0] * v, S + 0.105, z + n[1] * (u + o) + d[1] * v]; b.tri(q(-r, -r), q(0, r * 1.3), q(r, -r), 0xd0a060) }
  for (const [x, z, a] of hands) b.at(x, S, z, () => { b.limb([0.75, 0.07, -0.7], [0.95, 0.07, 0.75], 0.035, 0.035, WOOD, 3, false); b.box(0.95, 0, 0.78, 0.95, 0.12, 0.1, WOOD, 'fblrt'); b.at(-0.8, 0, 0.2, () => { b.lathe([[0.17, 0], [0.24, 0.42]], 6, 0x8a5a34); b.lathe([[0.22, 0.34], [0, 0.34]], 6, 0x3fa3b5) }) }, a)
  // flakes of bright stone strewn on the track for the games
  for (let k = 0; k < 190; k++) { const x = -160 + 318 * fleck(k, 2), v = fleck(k, 3) * 2 - 1, z = v * (side(x) - 1.5), r = 0.1 + 0.12 * fleck(k, 5), a = fleck(k, 6) * 3; if (abs(z) < 5.4 && x > -76 && x < 130) continue; if (hypot(max(0, x - X1), z) > 22 || (x < -150 && x < xf(z) + 1)) continue; b.quad([x + sin(a) * r * 0.6, S + 0.055, z - cos(a) * r * 0.6], [x - cos(a) * r, S + 0.055, z - sin(a) * r], [x - sin(a) * r * 0.6, S + 0.055, z + cos(a) * r * 0.6], [x + cos(a) * r, S + 0.055, z + sin(a) * r], k % 3 ? 0xfffdf2 : 0xdff0f2) }
}
// ---------------------------------------------------------------------------------------------- doors, until the gallery behind them is loaded
function shut(k) { // k: a section, or 5 for the middle gate alone
  return (b) => {
    const leaf = (w, h) => () => { for (const s of [-1, 1]) b.quad([s < 0 ? -w : 0, S, 0], [s < 0 ? 0 : w, S, 0], [s < 0 ? 0 : w, h, 0], [s < 0 ? -w : 0, h, 0], s < 0 ? 0x8a5a2c : 0x9b5f30); for (const y of [0.7, 2.2]) b.quad([-w, y, 0.04], [w, y, 0.04], [w, y + 0.16, 0.04], [-w, y + 0.16, 0.04], GILT) }
    if (k === 5) { const [x, z] = gate.p(gate.middle, gate.back - 0.6), [u, v] = gate.p(gate.middle, gate.r + 0.6); b.at(x, 0, z, leaf(1.8, 4.2), gate.middle - pi / 2); b.at(u, 0, v, leaf(1.8, 4.2), gate.middle + pi / 2); return }
    each(k, (i) => {
      const r = room(i), way = r === 'way'; if (way || zones.some((q) => q.climb === i)) { const y = way ? S : climbY(OPEN); back(b, i, way ? -WAY : -1.4, way ? WAY : 1.4, y, y + (way ? 4.05 : 3.0), OPEN + 0.08, 0x6b3c22) }
      if (r !== 'pass' && !way) return
      const g = way ? WAY : wide(i, 14.5) / 2 - 0.18, t = RM + 0.14; face(b, i, -g, g, S, 4.5, t, HONEY, 0.7, 0.7); face(b, i, -1.35, 1.35, S, 3.3, t + 0.05, PALE)
      for (const s of [-1, 1]) { face(b, i, s < 0 ? -1.2 : 0.03, s < 0 ? -0.03 : 1.2, S, 3.15, t + 0.09, s < 0 ? 0x8c4b2a : 0x9b5530); face(b, i, s * 0.25 - 0.06, s * 0.25 + 0.06, 1.4, 1.65, t + 0.13, GILT) } for (const y of [0.8, 2.3]) face(b, i, -1.2, 1.2, y, y + 0.13, t + 0.12, P.iron)
    })
    if (k === 4) { b.at(180, 0, 0, leaf(1.65, 5.5), pi / 2); for (const s of [-1, 1]) b.at(180, 0, s * 3.42, leaf(0.8, 3.45), pi / 2); b.at(173, 0, 0, leaf(1.65, 5.5), -pi / 2); for (const s of [-1, 1]) b.at(173, 0, s * 3.42, leaf(0.8, 3.45), -pi / 2) }
  }
}

const seatsBox = { h: 15.5, versions: ['near', 'far'], reach: 8 }, L2 = [89, 79, 79, 86, 48]
export default {
  id: 'circus', kind: 'grand', name: 'The Circus Maximus', sub: 'as rebuilt under Trajan, about AD 103. In 49 BC most of it was timber',
  notes: [
    { kind: 'known', text: 'About 600 by 140 m, the largest building for shows in the ancient world. Shown at 0.6 of that, 362 m long. People, steps, doors and seats are full size.' },
    { kind: 'known', text: 'In 49 BC the first masonry building was still to come: Caesar’s. Most seats were timber. Some stone seats for the great probably existed already; a continuous barrier is doubtful then.' },
    { kind: 'known', text: 'Outside, the ground floor stood on arches and the two storeys above were closed walls with windows. Behind the arches lay stairs, passages and shops by turns.' },
    { kind: 'known', text: 'Laps were counted by eggs in 174 BC. Agrippa added dolphins and eggs in 33 BC. The obelisk came from Egypt under Augustus and stands in Piazza del Popolo today.' },
    { kind: 'known', text: 'The arch at the round end, of AD 81, celebrates Titus’s war in Judaea and the destruction of Jerusalem in AD 70. Pieces of it were dug up in 2014 and 2015.' },
    { kind: 'known', text: 'Its text had seven lines; here are the first four. The rest says nobody had taken Jerusalem before Titus. That is false: Pompey took it in 63 BC.' },
    { kind: 'known', text: 'Men and women sat together in the ordinary seats, squeezed by the lines that marked the places. Ovid recommends it for meeting people. Senators had their own seats since Claudius.' },
    { kind: 'known', text: 'Pliny says shavings of a clear stone were strewn on the track, to make it shine during the games.' },
    { kind: 'likely', text: 'Reds and Whites are the oldest teams. A Red driver’s fan is told of in the 70s BC. In 49 BC Blues and Greens may not yet have raced; under Trajan all four did.' },
    { kind: 'likely', text: 'The gods’ box stood on the Palatine side. The site’s panels put the Sun’s temple among the Aventine seats, as here; Tertullian puts it in the middle. Their looks are ours.' },
    { kind: 'likely', text: 'How many people? 150,000 says Dionysius, 250,000 says Pliny. Both are doubted. Here about 5,000 stand for them.' },
    { kind: 'guessed', text: 'Real stalls were wide enough for a whole team. Ours are not: the curve leaves no room. So the doors stand open and four teams line up in front.' },
    { kind: 'guessed', text: 'The barrier may have been 6 to 7 m wide at this scale. Ours is 9, so the things on it can be read. The order of the statues is a guess.' },
    { kind: 'guessed', text: 'The track’s exact widths and bend, the towers’ height, the obelisk’s gilded tip, and the latrine down here: the one that was found lay in the upper gallery.' },
    { kind: 'guessed', text: 'The timber gallery’s roof, all paint, banners and gables, who sells what, saddlecloths and caps in team colours, the god on a litter, and fans sitting by colour.' },
    { kind: 'guessed', text: 'To fit the city: the track lies level with the street, though it was lower. Two short passages lead straight to the sand, and two screened blocks of seats can be reached.' },
  ],
  pieces: {
    ...Object.fromEntries(sections.map((s, k) => ['stand-' + s, { w: L2[k], d: 84.5, ...seatsBox, draw: stand(k) }])),
    ...Object.fromEntries(sections.map((s, k) => ['under-' + s, { w: L2[k], d: 66, h: 4.7, draw: under(k), versions: ['near'], reach: 9 }])),
    gates: { w: 21, d: 56, h: 11, draw: gates, versions: ['near', 'far'], reach: 7 },
    'barrier-west': { w: 105, d: 9, h: 11, draw: barrier(true), versions: ['near', 'far'], reach: 9 }, 'barrier-east': { w: 105, d: 9, h: 19, draw: barrier(false), versions: ['near', 'far'], reach: 9 },
    sand: { w: 337, d: 48, h: 0.3, draw: sand, versions: ['near', 'far'], strength: 0.4, cell: 0.6 },
    ...Object.fromEntries(Object.keys(RACE).map((c) => ['team-' + c, { w: 3.7, d: 5.4, h: 2.9, draw: (b) => team(b, c), versions: ['near', 'far'] }])),
    wreck: { w: 4, d: 3.6, h: 1.4, draw: (b) => wreck(b, 'red'), versions: ['near', 'far'] },
    ...Object.fromEntries([...sections, 'gates'].map((s, k) => ['shut-' + s, { w: [L2[k] ?? 9][0], d: k > 4 ? 6 : 66, h: 5.6, draw: shut(k), versions: ['near'], cell: 0.6 }])),
  },
}
