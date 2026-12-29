// The race grounds and small arenas: the Stadium of Domitian, the Circus Flaminius, Nero's and "Hadrian's", the amphitheatre of
// Taurus, the Castrense and the Ludus Magnus, put together from the pieces of tools/street/models/kit-arenas.js (kit-view.js draws them). Lots, solid ground, names and
// taps are as before: the stands fill the ground that was closed, and the sand stays open to walk on.
import { elevation } from '../map/geography.js'
import { ON, RING, POST, FOUNTAIN, aside } from '../arena/ludus.js'
const pi = Math.PI, S = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const PLASTER = 0xfff1d8, PALE = 0xffffff, OCHRE = 0xffd58f, ROSE = 0xf3b99c, TILE = 0xffffff, OLD = 0xe9d6c4, BRICK = 0xc87a54
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, HUES = [RED, BLUE, GOLD, WINE, GREEN]
// A length of a building: its own spot at the height of the lot's middle, still a tap on the whole.
const cut = (o) => (id, x, z, turn, parts, more) => { const c = Math.cos(o.yaw), n = Math.sin(o.yaw), X = o.x + x * c + z * n, Z = o.z - x * n + z * c; return { id: `${o.id}-${id}`, name: o.id, x: X, z: Z, y: elevation(o.x, o.z) - elevation(X, Z), yaw: o.yaw + turn, parts, colours: [PLASTER, TILE, RED], ...more } }
const inward = (s) => (-s * pi) / 2 // for what stands at the right (1) or left (-1) edge and looks at the sand
// What hides him behind a round end: slices across it, in the end's own metres. R, r: outer and inner reach; h: height.
const roundBoxes = (R, r, h, C = R, c = r) => range(8).map((i) => { const z0 = (C * i) / 8, z1 = (C * (i + 1)) / 8, w = R * Math.sqrt(1 - (z0 / C) ** 2), a = z1 < c ? r * Math.sqrt(1 - (z1 / c) ** 2) : 0; return [(a + w) / 2, -(z0 + z1) / 2, w - a, z1 - z0, 0, h] })
const half = (s, list) => list.map(([x, z, ...k]) => [s * x, z, ...k])
function stadium(o) {
  const at = cut(o), X = o.w / 2, L = 26.8, z0 = -54, out = []
  out.push(at('sand', 0, 0, 0, [{ k: 'arena-sta-end', z: z0 }, ...range(6).map((i) => ({ k: 'arena-sta-floor', z: z0 + 11 + 22 * i })), { k: 'arena-sta-start', z: 62 }, { k: 'arena-sta-pit', x: -13.4, z: 30 }]))
  for (const s of S) {
    for (const i of range(5)) out.push(at(`side${s}${i}`, s * X, z0 + (i + 0.5) * L, inward(s), [{ k: s > 0 && i === 2 ? 'arena-sta-tribune' : i % 2 ? 'arena-sta-side-b' : 'arena-sta-side' }], { colours: [[ROSE, OCHRE][i % 2], TILE, HUES[(i + (s > 0 ? 2 : 0)) % 5]], boxes: [[0, 4.5, L, 6.4, 0, 9.9], [0, 11.6, L, 8, 0, 4]] }))
    out.push(at('cap' + s, s * X, z0 + 5 * L, inward(s), [{ k: 'arena-sta-cap', sx: s }], { boxes: [] }))
    out.push(at('end' + s, 0, z0, 0, [{ k: 'arena-sta-apse', sx: s }], { colours: [OCHRE, TILE, s > 0 ? BLUE : GOLD], boxes: half(s, roundBoxes(31.6, 18, 8.5)) }))
    out.push(at(s > 0 ? 'prizes' : 'judges', s * 9.1, 72.8, pi, [{ k: s > 0 ? 'arena-sta-prizes' : 'arena-sta-judges' }], { small: 2, colours: [PALE, PALE, s > 0 ? RED : BLUE], boxes: [[0, 0, 3.1, 3, 0, 1.7]] }))
  }
  out.push(at('front', 0, o.d / 2, 0, [{ k: 'arena-sta-front' }], { thin: true, colours: [ROSE, TILE, RED], boxes: [...S.map((s) => [s * 18.6, -2.8, 26.8, 1.4, 0, 10.1]), ...S.map((s) => [s * 4.7, -2.8, 1.4, 1.9, 0, 11.4]), [0, -2.8, 8.2, 1.9, 7.4, 11.4]] }))
  return out
}
function northcircus(o) {
  const at = cut(o), X = o.w / 2, L = 25, z0 = -67, out = []
  const EDGE = { 1: ['bank', 'speak', 'market', 'bank-b', 'spoils', 'market-b'], [-1]: ['market-b', 'bank-b', 'bank', 'market', 'bank-b', 'bank'] }
  out.push(at('green', 0, 0, 0, [{ k: 'arena-fla-end', z: z0 }, ...range(6).map((i) => ({ k: 'arena-fla-floor', z: z0 + 13 + 26 * i - (i > 4 ? 1.2 : 0) }))]))
  for (const s of S) {
    for (const [i, k] of EDGE[s].entries()) out.push(at(`edge${s}${i}`, s * X, z0 + (i + 0.5) * L, inward(s), [{ k: 'arena-fla-' + k }], { thin: true, colours: [[PLASTER, OCHRE, ROSE][i % 3], i % 2 ? OLD : TILE, HUES[(i + (s > 0 ? 1 : 3)) % 5]], boxes: /bank/.test(k) ? [[0, 3.4, L, 5, 0, 2.4]] : k === 'spoils' ? [[0, 3.8, L, 6.2, 0, 2.4], [0, 3, 2, 2, 2, 5]] : k === 'speak' ? [[0, 3.7, 11.6, 6.2, 0, 2], [0, 1.2, 9, 0.6, 2, 5], ...S.map((t) => [t * 9.2, 3.4, 6.6, 5, 0, 2.4])] : [[0, 1.5, L, 0.8, 0, 2.9], ...range(3).map((j) => [(j - 1) * 7.6, 4.9, 4.8, 3.8, 2.6, 3.6])] }))
    out.push(at('cap' + s, s * X, z0 + 6 * L, inward(s), [{ k: 'arena-fla-cap', sx: s }], { boxes: [] }))
    out.push(at('end' + s, 0, z0, 0, [{ k: 'arena-fla-apse', sx: s }], { boxes: half(s, roundBoxes(18.4, 13, 2.4)) }))
    out.push(at('trough' + s, s * 6.2, 76.6, s > 0 ? 0 : pi, [{ k: 'arena-fla-trough' }], { small: 2, boxes: [[0, 0, 2.2, 2.7, 0, 1.1]] }))
    out.push(at('post' + s, -0.2, s > 0 ? -9.4 : -64.4, s > 0 ? 0 : pi, [{ k: 'arena-fla-post' }], { boxes: [[0, 0.2, 3.4, 2.8, 0, 4]] }))
  }
  out.push(at('mats', 0, 0, 0, [[-7.2, 8, 0], [7, 17, 1], [-7.4, 27, 1], [6.6, 38, 0], [-6.4, 47, 0], [7.2, 57, 1]].map(([x, z, v], i) => ({ k: 'arena-fla-mats' + (v ? '-b' : ''), x, z, yaw: pi / 2 + 0.3 * (i % 3 - 1), colours: [PALE, PALE, HUES[i % 5]] }))))
  for (const i of range(3)) out.push(at('mid' + i, -0.2, -52.4 + i * 15.5, 0, [{ k: i === 1 ? 'arena-fla-mid-b' : 'arena-fla-mid' }], { thin: true, colours: [PLASTER, TILE, HUES[(i * 2) % 5]], boxes: [[0, 0, 4, 12.4, 2.5, 3.7], [0, 0, 2, 12.4, 0, 1]] }))
  out.push(at('front', 0, o.d / 2, 0, [{ k: 'arena-fla-front' }], { thin: true, boxes: [...S.map((s) => [s * 11.2, -2, 16.8, 0.8, 0, 2.6]), [0, -2, 5.6, 0.6, 4.2, 5.2], ...S.map((s) => [s * 2.9, -2, 0.9, 0.9, 0, 7.6])] }))
  return out
}
function hadriancircus(o) {
  const at = cut(o), X = o.w / 2, L = 24.9, z0 = -77, colours = (i) => [BRICK, TILE, HUES[i % 5]], out = []
  out.push(at('basin', 0, 0, 0, [{ k: 'arena-had-end', z: z0 }, ...range(8).map((i) => ({ k: 'arena-had-floor', z: z0 + 11 + 22 * i }))]))
  for (const s of S) {
    for (const i of range(7)) out.push(at(`side${s}${i}`, s * X, z0 + (i + 0.5) * L, inward(s), [{ k: 'arena-had-side' }], { colours: colours(i + (s > 0 ? 2 : 0)), boxes: [[0, 5.8, L, 9.2, 0, 3.6], [0, 3.6, L, 4.6, 3.6, 7.4]] }))
    out.push(at('cap' + s, s * X, z0 + 7 * L, inward(s), [{ k: 'arena-had-cap', sx: s }], { boxes: [] }))
    out.push(at('end' + s, 0, z0, 0, [{ k: 'arena-had-apse', sx: s }], { colours: colours(s > 0 ? 1 : 4), boxes: half(s, roundBoxes(23, 14.6, 6.4)) }))
    out.push(at('store' + s, s * 7.55, 88.7, pi, [{ k: s > 0 ? 'arena-had-skiff' : 'arena-had-store' }], { small: 2, boxes: [[0, 0, 2.8, 3, 0, 1.6]] }))
    out.push(at('ship' + s, -0.1, s > 0 ? -25.6 : -59.4, s > 0 ? 0 : pi, [{ k: s > 0 ? 'arena-had-ship' : 'arena-had-ship-b' }], { boxes: [[0, 0, 5.6, 33.4, 0, 0.8], [0, 0, 4.2, 26, 0.8, 4.2], [0, 5, 2.6, 2.6, 4, 7], [0, -13, 1.4, 2.4, 4, 9]] }))
  }
  out.push(at('front', 0, o.d / 2, 0, [{ k: 'arena-had-front' }], { thin: true, colours: [0xe8b48c, TILE, RED], boxes: [...S.map((s) => [s * 16.3, -3, 14.6, 1.3, 0, 7.6]), ...S.map((s) => [s * 6.5, -3, 5, 1.8, 0, 11]), [0, -3, 8, 1.5, 5.3, 7]] }))
  return out
}
function taurus(o) {
  const at = cut(o), out = [at('sand', 0, 0, 0, [{ k: 'arena-tau-floor' }])]
  for (const s of S) for (const [i, k] of ['back', 'front'].entries()) {
    const list = half(s, roundBoxes(22.4, 13.4, 9.6, 26.3, 17.3))
    out.push(at(k + s, 0, 0, 0, [{ k: 'arena-tau-' + k, sx: s }], { colours: [i ? OCHRE : ROSE, PALE, HUES[(i + (s > 0 ? 2 : 0)) % 5]], boxes: i ? list.map(([x, z, w, d, ...h]) => { const l = Math.max(3.4, Math.abs(x) - w / 2), r = Math.abs(x) + w / 2; return [(s * (l + r)) / 2, -z, r - l, d, ...h] }).filter((q) => q[2] > 0.5) : list }))
  }
  out.push(at('gate', 0, 0, 0, [{ k: 'arena-tau-gate' }], { thin: true, boxes: [[0, 25.8, 10.4, 2.4, 4.9, 11], ...S.map((s) => [s * 4.1, 25.8, 2.2, 2.4, 0, 4.9])] }))
  return out
}
function nerocircus(o) {
  const at = cut(o), X = o.w / 2, L = 24.6, z0 = -76.2, out = []
  out.push(at('sand', 0, 0, 0, [{ k: 'arena-ner-end', z: z0 }, ...range(8).map((i) => ({ k: 'arena-ner-floor', z: z0 + 11 + 22 * i }))]))
  for (const s of S) {
    for (const i of range(7)) out.push(at(`side${s}${i}`, s * X, z0 + (i + 0.5) * L, inward(s), [{ k: 'arena-ner-side' }], { colours: [[PLASTER, OCHRE][i % 2], TILE, HUES[(i + (s > 0 ? 1 : 3)) % 5]], boxes: [[0, 4.9, L, 8.6, 0, 2.6], [0, 2.8, L, 4.4, 2.6, 4.8]] }))
    out.push(at('cap' + s, s * X, z0 + 7 * L, inward(s), [{ k: 'arena-ner-cap', sx: s }], { boxes: [] }))
    out.push(at('end' + s, 0, z0, 0, [{ k: 'arena-ner-apse', sx: s }], { colours: [PLASTER, TILE, s > 0 ? GOLD : WINE], boxes: half(s, roundBoxes(21.6, 14, 4.6)) }))
    out.push(at('barrier' + s, -0.1, -42, s > 0 ? 0 : pi, [{ k: 'arena-ner-bar' }], { colours: [ROSE, TILE, RED], boxes: [[0, 17.5, 5.1, 34.6, 0, 1.2], [0, 33.4, 3.6, 2, 1, 5.6]] }))
  }
  out.push(at('obelisk', -0.1, -42, 0, [{ k: 'arena-ner-obelisk' }], { boxes: [[0, 0, 5, 5, 0, 1.6], [0, 0, 2.6, 2.6, 1.6, 24]] }))
  out.push(at('gates', 0, 87.6, 0, [{ k: 'arena-ner-gates' }], { thin: true, boxes: [[0, 0, 26, 3.2, 4.2, 6], ...S.map((s) => [s * 7.2, 0, 3.3, 3, 0, 4.2])] }))
  out.push(at('front', 0, o.d / 2, 0, [{ k: 'arena-ner-front' }], { thin: true, boxes: [...S.map((s) => [s * 12.7, -2.6, 18.2, 1, 0, 4.7]), [0, -2.6, 7, 0.6, 5, 6]] }))
  return out
}
// What hides him behind the ring: a grid over one quarter, x to the right and z to the back; the covered way is open below.
const CELL = 1.6, HIGH = [2.2, 4.6, 6]
const ludBoxes = (front) => { const out = [], [a, b] = RING.earth, [A, B] = RING.out
  for (let z = CELL / 2; z < B; z += CELL) { let run = null
    for (let x = CELL / 2; x < A + CELL; x += CELL) {
      const q = Math.hypot(x / A, z / B), on = Math.hypot(x / a, z / b) > 1.03 && q < 1 && !(front && x < RING.way), k = on ? (q > 0.93 ? 2 : q > 0.8 ? 1 : 0) : -1, under = on && aside(x, z) < RING.half + 0.5
      const kind = !on || (under && k === 0) ? -1 : k + (under ? 10 : 0)
      if (run && run.kind === kind) run.to = x + CELL / 2
      else { if (run && run.kind >= 0) out.push(run); run = { kind, z, from: x - CELL / 2, to: x + CELL / 2 } }
    }
    if (run?.kind >= 0) out.push(run)
  }
  return out.map((r) => [(r.from + r.to) / 2, front ? r.z : -r.z, r.to - r.from, CELL, r.kind >= 10 ? 2.5 : 0, HIGH[r.kind % 10]]) }
function ludus(o) {
  const at = cut(o), out = [at('sand', 0, 0, 0, [{ k: 'arena-lud-floor' }])], walls = [[27.5, -10.9, 1.2, 15.4, 0, 4.4], [16.8, -18, 22.6, 1.1, 0, 4.4]]
  for (const s of S) {
    out.push(at('back' + s, 0, 0, 0, [{ k: 'arena-lud-back', sx: s }], { thin: true, colours: [OCHRE, PALE, s > 0 ? RED : BLUE], boxes: half(s, ludBoxes(false)) }))
    out.push(at('front' + s, 0, 0, 0, [{ k: 'arena-lud-front', sx: s }], { thin: true, colours: [OCHRE, PALE, s > 0 ? GOLD : WINE], boxes: half(s, ludBoxes(true)) }))
    // (the corner's own right is the lot's left once it is turned to the front)
    for (const f of S) out.push(at(`corner${s}${f}`, 0, 0, f > 0 ? pi : 0, [{ k: 'arena-lud-corner', sx: s }], { thin: true, colours: [s * f > 0 ? PLASTER : ROSE, TILE, RED], boxes: half(s, walls) }))
  }
  out.push(at('gate', 0, 0, 0, [{ k: 'arena-lud-gate' }], { thin: true, boxes: [[0, 18, 10.8, 1.9, 5, 9], ...S.map((s) => [s * 4.6, 18, 1.6, 1.9, 0, 5])] }))
  out.push(at('gear', 0, 0, 0, S.map((s) => ({ k: 'arena-lud-post', x: s * POST, yaw: (-s * pi) / 2 })), { small: 2, boxes: S.map((s) => [s * POST, 0, 1.5, 1.5, 0, 3.3]) }))
  return out
}
function castrense(o) {
  const at = cut(o), out = [at('sand', 0, 0, 0, [{ k: 'arena-cas-floor' }]), at('door', 0, -20.2, 0, [{ k: 'arena-cas-door' }], { boxes: [[0, -0.2, 4.6, 0.9, 0, 3.7]] })]
  for (const s of S) for (const [i, k] of ['back', 'front'].entries()) {
    const list = half(s, roundBoxes(29, 16.6, 11, 33.4, 22.6))
    out.push(at(k + s, 0, 0, 0, [{ k: 'arena-cas-' + k, sx: s }], { colours: [BRICK, TILE, s > 0 ? WINE : GOLD], boxes: i ? list.map(([x, z, w, d, ...h]) => { const l = Math.max(3.9, Math.abs(x) - w / 2), r = Math.abs(x) + w / 2; return [(s * (l + r)) / 2, -z, r - l, d, ...h] }).filter((q) => q[2] > 0.5) : list }))
  }
  out.push(at('gate', 0, 0, 0, [{ k: 'arena-cas-gate' }], { thin: true, boxes: [[0, 32.3, 11.2, 2, 5.3, 10.7], ...S.map((s) => [s * 4.5, 32.3, 2.1, 2, 0, 5.3])] }))
  return out
}
// ---- What a race or a bout needs to know, plain, in the lot's own metres (x across, z along, the way in at +z). half: half-sizes
// of the open sand; solid: [x, z, w, d] of whatever stands inside it; watch: spots by the edge with the whole sand in view.
export const grounds = {
  nerocircus: { kind: 'race', middle: [0, -42], half: [12.4, 46], bend: { z: -76.4, r: 12.4 }, barrier: { x: 0, z: -42, w: 6, d: 70 }, posts: [[0, -7], [0, -77]], gates: [{ x: -10.9, z: 87.6, w: 3.4 }, { x: 0, z: 87.6, w: 10.8 }, { x: 10.9, z: 87.6, w: 3.4 }], clear: { x: [-12, 12], z: [-6, 85] }, solid: [[-7.25, 87.6, 3.5, 3.4], [7.25, 87.6, 3.5, 3.4]], watch: [[0, 94], [-10.8, 60], [10.8, 60]] },
  ludus: { kind: 'bout', middle: [0, 0], half: [17.2, 11.2], sand: RING.sand, ring: 11.5, gates: [{ x: 0, z: 17.5, w: 7 }], solid: S.map((s) => [s * POST, 0, 1.7, 1.7]), watch: [[-2.4, 13.4], [2.4, 13.4], [0, 16]] },
  castrense: { kind: 'bout', middle: [0, 0], half: [13.4, 19], gates: [{ x: 0, z: 20, w: 7.2 }, { x: 0, z: -20.2, w: 3.2, shut: true }], start: [0, -17.5], solid: [], watch: [[-2, 22], [2, 22]] },
}
const MAKE = { nerocircus, ludus, castrense, stadium, northcircus, hadriancircus, taurus }
const REST = true // the six besides the Ludus at once
export const OFF = [...(REST ? [] : ['stadium', 'northcircus', 'hadriancircus', 'taurus', 'nerocircus', 'castrense']), ...(ON ? [] : ['ludus'])] // an id here gives that place its old drawing back (the Ludus: ludus.js, which its ground and the map go by too)
export const takes = (mark) => mark.id in MAKE && !OFF.includes(mark.id)
export const places = (asked) => asked.flatMap((o) => MAKE[o.id](o))
// ---- For whoever fills the stands (tools/street/kit/crowd.js): every row of seats as a line in the lot's metres and the height of
// its seat. One line runs down the left side, round the end and up the right. Flaminius has boards on the grass, and no more.
const ROWS = { ludus: { n: 7, r: 1, y: 1.25, dr: 1.15, dy: 0.48, x: RING.earth[0], c: RING.earth[1], k: 2 / 3, oval: 4.3, split: 3 }, nerocircus: { n: 5, r: 1, y: 1.15, dr: 0.85, dy: 0.5, x: 13, c: 13.4, k: 0.96, z: -76.2, to: 95.8 }, castrense: { n: 8, r: 1.2, y: 2.6, dr: 1.2, dy: 0.76, x: 14.5, c: 20.5, k: 0.88, oval: 4.3 }, stadium: { n: 10, r: 1.7, y: 1.3, dr: 0.98, dy: 0.66, x: 17.52, c: 18, k: 0.93, z: -54, to: 80 }, hadriancircus: { n: 4, r: 1.4, y: 3.5, dr: 1.45, dy: 0.72, x: 13.88, c: 13.9, k: 1, z: -77, to: 97.3 }, taurus: { n: 7, r: 1.3, y: 2.2, dr: 1.15, dy: 0.86, x: 12.1, c: 16.7, k: 1, oval: 3.8 }, northcircus: { n: 3, r: 0.85, y: 0.69, dr: 1.05, dy: 0.58, x: 12, c: 11.5, k: 1, z: -67, to: 83 } }
export const seats = (id) => { const q = ROWS[id]; return !q ? [] : range(q.n).flatMap((i) => {
  const board = id === 'northcircus', r = q.r + (i + (board ? 1 : 0.55)) * q.dr, a = q.x + r, c = q.c + r * q.k, y = q.y + (i + 1) * q.dy, end = q.oval ? pi - Math.asin(q.oval / a) : pi / 2, n = q.oval ? 40 : 20
  const bow = range(n + 1).map((j) => { const t = -end + (2 * end * j) / n; return [a * Math.sin(t), (q.z || 0) - c * Math.cos(t)] })
  if (i < q.split) return bow.reduce((out, p) => (aside(...p) < RING.half + 0.4 ? out.at(-1).length && out.push([]) : out.at(-1).push(p), out), [[]]).filter((l) => l.length > 1).map((line) => ({ y, line })) // (the low rows stop at the covered ways)
  return { y, line: q.oval ? bow : [[-a, q.to], ...bow, [a, q.to]] }
}) }
// ---- Where people belong (nobody is modelled here), in the lot's metres. first: the ones that matter most.
const TUNICS = [0xf3dcb0, 0xd98a7a, 0x9fc0c4, 0xe3b45c, 0xb7c08a, 0xcaa3b8, 0xe0a083], SKINS = [0xc9814f, 0xb06a42, 0xd99a68]
const who = (building, name, x, z, does, dress = 'tunic', more = {}) => ({ id: `${building}-${name}`, building, x, z, yaw: 0, y: 0.16, does, look: { dress, c: TUNICS[(name.length * 3 + Math.round(Math.abs(x + z))) % 7], skin: SKINS[Math.round(Math.abs(x * 3 + z)) % 3], hair: 0x2a1610 }, ...more })
const pair = (building, name, x, z, does, dress, more) => S.map((s, i) => who(building, name + (i + 1), x + s * 0.65, z, does, dress, { yaw: (-s * pi) / 2, with: [`${building}-${name}${2 - i}`], ...more }))
export const people = [
  // Stadium: runners going round, jumpers, wrestlers, the judges and the man who minds the prizes
  ...range(3).map((i) => who('stadium', 'runner' + (i + 1), -6 + i * 3, 50 - i * 7, 'run', 'tunic', { first: i === 0, path: [[-6 + i * 2, 58], [-6 + i * 2, -40], [6 - i, -46], [10 - i * 2, -40], [10 - i * 2, 58], [2, 60]] })),
  ...pair('stadium', 'wrestler', 9, 40, 'wrestle', 'tunic', { first: true }), who('stadium', 'jumper', -10.5, 33, 'weights'), who('stadium', 'oiled', 12.5, 60, 'scrape', 'towel', { yaw: pi }),
  who('stadium', 'judge', -9.8, 72.3, 'sit', 'long', { y: 1, yaw: pi }), who('stadium', 'prizes', 7, 71, 'guard', 'tunic', { yaw: pi }), ...pair('stadium', 'friends', -14, 12, 'argue', 'long'), who('stadium', 'sweeper', 14, 70, 'sweep'),
  // Flaminius: buyers and sellers, a speaker and those who listen, a guard over the spoils
  ...[[14.8, 73, 0], [14.8, 81, 0], [-14.8, -59, 1], [-14.8, 16, 1], [14.8, -4, 0]].map(([x, z], i) => who('northcircus', 'seller' + (i + 1), x + (x > 0 ? 0.6 : -0.6), z, 'sell', 'tunic', { yaw: x > 0 ? -pi / 2 : pi / 2, first: i === 0 })),
  ...[[10.6, 73.6], [10.4, 65.5], [-10.4, -54], [10.4, -4.6]].map(([x, z], i) => who('northcircus', 'buyer' + (i + 1), x, z, 'wait', i % 2 ? 'long' : 'tunic', { yaw: x > 0 ? pi / 2 : -pi / 2 })),
  who('northcircus', 'speaker', 14.8, -29.5, 'wait', 'long', { y: 1.97, yaw: -pi / 2, first: true }), ...range(4).map((i) => who('northcircus', 'listener' + (i + 1), 8.6 - (i % 2) * 1.3, -33 + i * 2.3, 'wait', i % 2 ? 'long' : 'tunic', { yaw: pi / 2 })),
  who('northcircus', 'guard', 10.7, 45.5, 'guard', 'tunic', { yaw: -pi / 2, first: true }), ...pair('northcircus', 'haggler', -4, 47, 'argue', 'tunic'), ...pair('northcircus', 'player', -9.6, 2, 'dice', 'tunic'), who('northcircus', 'porter', 0, 30, 'walk', 'tunic', { path: [[0, 82], [1, 20], [6, 4], [6, -50], [6, 4], [1, 20]] }),
  // The basin: a gang clears the mud, two shipwrights, a man at the wheel
  ...range(3).map((i) => who('hadriancircus', 'mud' + (i + 1), [-9, 8.6, -7.6][i], [30, 12, -20][i], 'sweep', 'tunic', { yaw: i * 2, first: i === 0 })), ...pair('hadriancircus', 'wright', 5.6, -10, 'argue', 'tunic', { first: true }),
  who('hadriancircus', 'keeper', -5.4, 94, 'guard', 'tunic', { yaw: pi }), who('hadriancircus', 'walker', 7, 60, 'walk', 'tunic', { path: [[7, 80], [7, -76], [4, -82], [-4, -82], [-8, -76], [-8, 80]] }), who('hadriancircus', 'visitor', 1, 78, 'wait', 'long', { yaw: pi }),
  // Nero's gardens: grooms and gardeners
  ...pair('nerocircus', 'driver', -4, 76, 'argue', 'tunic', { first: true }), who('nerocircus', 'groom', 9.8, 72, 'sweep', 'tunic', { first: true }), who('nerocircus', 'gardener', -4.6, -30, 'sweep', 'tunic', { yaw: pi / 2 }), who('nerocircus', 'watcher', 10, 40, 'wait', 'long', { yaw: -pi / 2 }), who('nerocircus', 'keeper', -2.4, 94, 'guard', 'tunic'),
  // The school: outside the ring, which belongs to Bucco
  who('ludus', 'striker1', -14.6, 1.2, 'weights', 'tunic', { yaw: -pi / 2, first: true }), who('ludus', 'striker2', 14.6, -1.2, 'weights', 'tunic', { yaw: pi / 2 }), ...pair('ludus', 'resting', -22.6, 16.2, 'dice', 'tunic'), who('ludus', 'guard', 2.6, 15.2, 'guard', 'tunic'), who('ludus', 'smith', 22.4, -16.3, 'sweep', 'tunic'),
  // Castrense
  who('castrense', 'raker', -8, 6, 'sweep', 'tunic', { first: true }), ...pair('castrense', 'guards', 0, 18, 'argue', 'tunic'), who('castrense', 'keeper', 3.4, -17, 'guard', 'tunic', { first: true }),
  // Taurus: the morning before the show
  ...pair('taurus', 'fencer', 2, -4, 'wrestle', 'tunic', { first: true }), who('taurus', 'raker', -6, 5, 'sweep', 'tunic', { first: true }), who('taurus', 'porter', -1.6, 12, 'guard', 'tunic'), ...pair('taurus', 'bettor', 6.4, 7, 'argue', 'long'),
]
