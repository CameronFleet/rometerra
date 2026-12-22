// Trees, ground cover, gardens, rock and paths for the hills, and what each of the seven hills is planted with. Metres; people are 2.2 tall.
//
// WHICH WAY IS UP. As in scalae.js: y = 0 is the ground at the piece's middle, the low side is the front (+z), the high side the back (-z).
//   Trees, rocks and gardens may be turned any way; every trunk and rock goes on below the ground (`roots`), so it can stand on a bank without a gap.
// GROUND COVER comes three times: `shrub` for ground up to 15%, `shrub_up` built for a bank of 30% (use from 15 to 50%), `shrub_steep` for one of 70% (use from 50 to 90%). coverFor(kind, grade) picks one.
//   The last two must face straight down the bank: yaw = Math.atan2(dx, dz) of the way down. On level ground turn them freely. Patches are about 3 x 2.6; put them 2 to 2.6 apart, so that they run together.
//   There is no far version: `far` is one buried triangle, so the game can leave cover out beyond the middle distance. Colour the ground there by drift(), or at least with the hill's `tone`.
// WALL TOPS. `capLow` and `capTrail` are 2.5 long and hang over a wall: origin on the wall's face, y = the wall's h + 0.16 (scalae's cap). `crevice` grows out of a rock face or cliff: origin on the face, y anywhere.
// CROWNS. crown[piece] = [bottom, top, radius]. The camera stands 25 m behind the player and 8 m up, so its line of sight to his head rises 0.27 per metre.
//   clearOf(piece) gives how near to a path a tree may stand on the camera's side: closer than `near` its leaves are over the line, farther than `far` they are under it, in between they can hide him. Slim trees hide him only for a moment.
//   So: big pines beside roads and squares; olives, figs, holm oaks and fruit trees on closed ground, or uphill of a path; `slim` trees on terrace edges.
// CAVE AND QUARRY stand at the foot of a bank or against a wall: the ground's edge at the piece's `foot` (v), level in front of it. Their tops run 5 back into the hill. A wall or cliff wants cave at v = -1.2.
// PATHS. `joins`, `slope`, `floor` as in scalae.js. No path is steeper than 25%; logs climb 0.65 in 3.25 (20%), treads 0.65 in 2.6 (25%).
// RECIPES. recipes[hill] says what grows, how thick and why; planting(...) turns one into a list of pieces for a piece of ground. Amounts are for 1,000 square metres of planted ground.
const N = Math.PI
export const size = { path: 1.6, patch: [3.2, 2.8], roots: 0.6, rockRoots: 2.2 }
export const covers = ['shrub', 'myrtle', 'grass', 'flowers', 'broom', 'bramble', 'acanthus', 'osiers']
export const grades = { '': 0, _up: 0.3, _steep: 0.7 }
export const coverFor = (kind, grade) => kind + (grade < 0.15 ? '' : grade < 0.5 ? '_up' : '_steep')
export const paths = {
  path: { d: 3, h: 0, s: 1 }, pathWorn: { d: 3, h: 0, s: 4 }, pathBend: { d: 3, h: 0, bend: N / 4, s: 2 }, // pathBend turns 45 degrees to the right on the way up; flip it to go left
  path12: { d: 0.325 / 0.12, h: 0.325, s: 3 }, logs: { d: 3.25, h: 0.65, steps: 4, kind: 'logs', s: 5 }, treads: { d: 2.6, h: 0.65, steps: 4, kind: 'stone', s: 6 },
}
const map = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v, k)]))
export const joins = map(paths, ({ d, h, bend }) => bend ? [[0, d / 2, 0], [(d / bend) * (1 - Math.cos(bend)), d / 2 - (d / bend) * Math.sin(bend), 0, -bend]] : [[0, d / 2, 0], [0, -d / 2, h, 0]])
export const slope = map(paths, ({ d, h, bend }) => (u, v) => {
  if (!bend) return Math.abs(u) <= size.path / 2 && Math.abs(v) <= d / 2 + 1e-9 ? 0.03 + h * (0.5 - v / d) : null
  const R = d / bend, x = R - u, z = d / 2 - v, a = Math.atan2(z, x); return Math.abs(Math.hypot(x, z) - R) <= size.path / 2 && a >= -1e-9 && a <= bend + 1e-9 ? 0.03 : null
})
const floor = { ...slope, ...Object.fromEntries(['logs', 'treads'].map((k) => [k, (u, v) => { const p = paths[k]; return slope[k](u, v) == null ? null : 0.03 + (p.h / p.steps) * Math.min(p.steps, Math.floor((0.5 - v / p.d) * p.steps + 0.5)) }])) }
export const crown = { // measured on the near version
  pineA: [10, 13.4, 5], pineB: [8.8, 11.8, 4.9], pineSmallA: [6.2, 8.6, 3.9], pineSmallB: [5.5, 7.7, 3.2], cypressA: [0.6, 10, 1.1], cypressB: [0.6, 7.6, 1], cypressSlim: [0.6, 6.2, 0.6],
  oliveA: [2.5, 4.7, 2.2], oliveB: [2.5, 4.4, 2.6], holmA: [3.5, 8.3, 3.5], holmB: [3.9, 9.3, 3.3], plane: [5.1, 11.2, 4.7], fig: [2.3, 4.6, 2.4], pomegranate: [2.3, 4.6, 2.4], laurel: [1, 5.1, 1.1], willow: [1.5, 4.3, 1.7],
}
export const slim = ['cypressA', 'cypressB', 'cypressSlim', 'laurel']
export const foot = { cave: -0.6, quarry: -2.2 }
const RISE = 0.27, HEAD = 2.2
export const clearOf = (piece) => { const [low, top, r] = crown[piece]; return { near: Math.max(0, +((low - HEAD) / RISE - r).toFixed(1)), far: +((top - HEAD) / RISE + r).toFixed(1) } }

// ------------------------------------------------------------ the seven hills
// trees: [piece, share]; groves: how many, how many trees in each, how far apart; lone: single trees. cover: [kind, share], and how much of the ground it hides. rock: how many groups.
// once: a set piece to place by hand, one or two on the whole hill.
// edge: for terrace edges and wall tops, one every `step` metres. gardens: what to set on level terraces, one for every so many square metres. tone: the bank's colour from far away; under: the colour of the cover itself (see drift).
// sure: 'sourced' (a source names the plant on this hill), 'likely' (a source gives the kind of place), 'guessed'. References in sources/horti.md.
export const recipes = {
  capitoline: { name: 'Capitoline', character: 'bare rock and dark cypresses round the temples; two old groves by the Asylum', sure: 'likely', under: 0x7a8448, tone: 0x8f9a58,
    why: [['sourced', 'Livy 1.8: the Asylum lies "between two groves" on the way down'], ['sourced', 'Livy 1.10: an oak held sacred by the shepherds, where Romulus hung his spoils'], ['guessed', 'the cypresses, and scrub on the cliffs']],
    trees: [['holmA', 3], ['holmB', 2], ['cypressA', 3], ['cypressB', 2]], groves: { n: 2.4, of: [4, 7], apart: 0.85 }, lone: 2.4, cover: { hides: 0.42, kinds: [['shrub', 4], ['grass', 4], ['bramble', 1], ['flowers', 1]] }, rock: { n: 5, kinds: [['rockTall', 3], ['rockLedge', 3], ['rockLow', 2], ['boulders', 2]] },
    edge: { step: 5, kinds: [['cypressSlim', 3], ['cypressB', 2]], caps: [['capLow', 3], ['capTrail', 1]] }, gardens: { every: 1500, kinds: [['vines', 2], ['well', 1]] } },
  palatine: { name: 'Palatine', character: 'rich men’s gardens: tall pines and planes over clipped myrtle, acanthus and laurel', sure: 'likely', under: 0x5f8642, tone: 0x86a052,
    why: [['sourced', 'Plutarch, Romulus 20: a sacred cornel tree near the steps down to the Circus'], ['sourced', 'Pliny 15.77: the fig of Romulus stood at the Lupercal, below the hill'], ['guessed', 'pines, planes and clipped beds: the great houses are sure, their planting is not']],
    trees: [['pineA', 3], ['pineB', 3], ['plane', 1], ['laurel', 2], ['fig', 1]], groves: { n: 1.6, of: [3, 5], apart: 0.72 }, lone: 1.5, cover: { hides: 0.55, kinds: [['myrtle', 4], ['acanthus', 4], ['flowers', 2], ['grass', 1]] }, rock: { n: 1, kinds: [['rockLedge', 1], ['rockLow', 1]] },
    edge: { step: 4, kinds: [['laurel', 3], ['cypressSlim', 2]], caps: [['capTrail', 3], ['capLow', 1]] }, gardens: { every: 500, kinds: [['pergola', 3], ['cistern', 1], ['orchard', 1]] } },
  aventine: { name: 'Aventine', character: 'laurels above a working people’s hill of vegetable plots, figs and fences', sure: 'sourced', under: 0x7d8c48, tone: 0x8ba055,
    why: [['sourced', 'Varro, On the Latin Language 5.152 and Pliny 15.138: Lauretum, a part of the hill where a laurel wood was cut down to build'], ['likely', 'so only a remnant of the laurels is left by now'], ['guessed', 'the plots of the plain people who lived there']],
    trees: [['laurel', 6], ['fig', 2], ['oliveA', 1], ['pineSmallA', 1]], groves: { n: 2.4, of: [5, 9], apart: 1.05 }, lone: 2, cover: { hides: 0.5, kinds: [['grass', 3], ['shrub', 3], ['flowers', 2], ['bramble', 2]] }, rock: { n: 2.5, kinds: [['rockLow', 2], ['rockLedge', 2]] }, once: ['cave'],
    edge: { step: 5, kinds: [['laurel', 1]], caps: [['capLow', 1], ['capTrail', 1]] }, gardens: { every: 260, kinds: [['cabbages', 3], ['beans', 3], ['vines', 1], ['priapus', 1], ['well', 1]] } },
  caelian: { name: 'Caelian', character: 'the oak hill: dense dark holm oaks, bramble below, an old quarry', sure: 'sourced', under: 0x66773a, tone: 0x76894a,
    why: [['sourced', 'Tacitus, Annals 4.65: once called Querquetulanus, for it was full of oaks'], ['guessed', 'holm oak for "quercus", which may as well have been a tree that drops its leaves; that oaks were left in 49 BC'], ['likely', 'a quarry: tufa was cut on Rome’s own hills, but no source opened names this one']],
    trees: [['holmA', 5], ['holmB', 5], ['laurel', 1]], groves: { n: 3.6, of: [4, 8], apart: 0.72 }, lone: 1, cover: { hides: 0.5, kinds: [['bramble', 4], ['shrub', 3], ['grass', 2], ['acanthus', 1]] }, rock: { n: 2, kinds: [['boulders', 3], ['rockLow', 2]] }, once: ['quarry'],
    edge: { step: 6, kinds: [['laurel', 2], ['cypressSlim', 1]], caps: [['capLow', 2], ['capTrail', 1]] }, gardens: { every: 900, kinds: [['hives', 2], ['orchard', 2], ['rubbleGap', 1]] } },
  esquiline: { name: 'Esquiline', character: 'small old groves, each fenced off, in rough dry grass; towards the wall it goes wild', sure: 'sourced', under: 0xb5a55e, tone: 0xa8a35c,
    why: [['sourced', 'Varro 5.49: the grove of Facutal, the Lares of the oak grove, the groves of Mefitis and Juno Lucina, all small by then'], ['sourced', 'Pliny 16.37: Facutal was a grove of beeches (the plane stands in for them)'], ['sourced', 'Horace, Satires 1.8: before the new gardens this was a white field of bones, a burial ground of the poor'], ['likely', 'so rough grass outside the wall']],
    trees: [['plane', 3], ['holmA', 4], ['holmB', 2], ['pineSmallB', 1]], groves: { n: 1.4, of: [4, 7], apart: 0.7 }, lone: 0.6, cover: { hides: 0.6, kinds: [['grass', 7], ['bramble', 1], ['flowers', 1], ['shrub', 1]] }, rock: { n: 1, kinds: [['boulders', 2], ['rockLow', 1]] },
    edge: { step: 8, kinds: [['cypressB', 1]], caps: [['capLow', 1]] }, gardens: { every: 900, kinds: [['rubble', 3], ['rubbleGap', 2], ['priapus', 1]] } },
  viminal: { name: 'Viminal', character: 'osiers: pollard willows and beds of golden rods in the damp hollows, basket-makers’ country', sure: 'sourced', under: 0xaca858, tone: 0x9ba352,
    why: [['sourced', 'Varro 5.51: named after Jupiter Viminius, or because osier beds were there; Pliny 16.37: osiers were fetched from it'], ['guessed', 'that some were left in 49 BC, and the reed fences']],
    trees: [['willow', 9], ['fig', 1]], groves: { n: 3, of: [5, 8], apart: 1.05 }, lone: 1, cover: { hides: 0.55, kinds: [['osiers', 5], ['grass', 3], ['flowers', 1], ['bramble', 1]] }, rock: { n: 0.6, kinds: [['boulders', 1]] },
    edge: { step: 7, kinds: [['cypressSlim', 1]], caps: [['capLow', 1]] }, gardens: { every: 420, kinds: [['fence', 4], ['beans', 2], ['cabbages', 2], ['cistern', 1]] } },
  quirinal: { name: 'Quirinal', character: 'a wood behind a good old house, myrtles, pomegranates; terraced vines and pines towards the Pincian', sure: 'sourced', under: 0x6c8a46, tone: 0x86a058,
    why: [['sourced', 'Nepos, Atticus 13: the charm of his house on the Quirinal was its wood'], ['sourced', 'Pliny 15.120: two myrtles stood before the temple of Quirinus'], ['likely', 'Suetonius, Domitian 1: a street called Pomegranate, named a century later'], ['likely', 'Lucullus laid out his gardens on the Pincian about 60 BC; what grew there is guessed']],
    trees: [['pineA', 1], ['pineB', 1], ['pineSmallA', 2], ['pomegranate', 3], ['cypressA', 1], ['oliveA', 1]], groves: { n: 2, of: [3, 6], apart: 0.8 }, lone: 1.5, cover: { hides: 0.55, kinds: [['myrtle', 5], ['flowers', 2], ['broom', 2], ['grass', 2]] }, rock: { n: 1, kinds: [['rockLedge', 1], ['rockLow', 1]] },
    edge: { step: 5, kinds: [['cypressSlim', 2], ['laurel', 1]], caps: [['capTrail', 2], ['capLow', 1]] }, gardens: { every: 380, kinds: [['vines', 4], ['vineTree', 2], ['pergola', 2], ['hives', 1]] } },
}
// ------------------------------------------------------------ planting by recipe: always the same for the same seed
const hash = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v) }
const patchy = (x, z, s) => { const i = Math.floor(x), j = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(z - j), h = (a, b) => hash(a, b, s); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v }
const thick = (x, z, seed) => 0.65 * patchy(x / 9, z / 6.5, seed) + 0.35 * patchy(x / 3.6, z / 3, seed + 2)
// How thick the cover stands at a point, 0 to 1, for the same seed as planting(): mix the ground's colour towards recipes[hill].under by this much, and the slope still looks planted where the cover itself is no longer drawn.
export const drift = (hill, x, z, seed = 1) => { const t = (thick(x, z, seed) - 0.5 - (0.5 - recipes[hill].cover.hides) * 0.85) / 0.22; return Math.max(0, Math.min(1, t + 0.5)) }
const pick = (list, t) => { let sum = list.reduce((a, q) => a + q[1], 0) * Math.min(0.9999, t); for (const [k, w] of list) if ((sum -= w) < 0) return k; return list.at(-1)[0] }
const bulky = { rockLow: 3.4, rockLedge: 3.2, rockTall: 2.6, boulders: 2.4 }
// hill: a key of `recipes`. area: { x0, x1, z0, z1 }. height(x, z). free(x, z): false where nothing may grow (paths, houses). Returns pieces to put, cover last. thin: 0 to 1, share of the cover kept.
export function planting({ hill, area, height, free = () => true, seed = 1, thin = 1 }) {
  const R = recipes[hill], W = area.x1 - area.x0, D = Math.abs(area.z1 - area.z0), z0 = Math.min(area.z0, area.z1), k = (W * D) / 1000, trees = [], rocks = [], cover = []
  const inside = (x, z) => x >= area.x0 && x <= area.x1 && z >= z0 && z <= z0 + D && free(x, z), clear = (list, x, z, r) => list.every((q) => Math.hypot(q.x - x, q.z - z) > r + (q.r || 0)), count = (n, s) => Math.floor(n * k + hash(seed, s, 1))
  const down = (x, z) => { const e = 0.6, gx = (height(x - e, z) - height(x + e, z)) / (2 * e), gz = (height(x, z - e) - height(x, z + e)) / (2 * e); return { grade: Math.hypot(gx, gz), yaw: Math.atan2(gx, gz) } }
  const spot = (i, s) => [area.x0 + W * hash(i, seed, s), z0 + D * hash(i, seed, s + 1)]
  for (let i = 0; i < count(R.rock.n, 5); i++) for (let t = 0; t < 6; t++) { const [x, z] = spot(i * 7 + t, 11), piece = pick(R.rock.kinds, hash(i, seed, 13)), d = down(x, z), r = bulky[piece] * 0.6; if (!inside(x, z) || !clear(rocks, x, z, r)) continue; rocks.push({ piece, x, z, yaw: d.yaw + (hash(i, seed, 14) - 0.5) * 0.7, r }); break }
  // groves: one leading kind each, with a stranger now and then; trees stand closer than their crowns are wide
  for (let i = 0; i < Math.max(1, count(R.groves.n, 6)); i++) {
    let c = null; for (let t = 0; t < 12 && !c; t++) { const [x, z] = spot(i * 13 + t, 21); if (inside(x, z) && clear(trees, x, z, 11 - t * 0.7)) c = [x, z] } if (!c) continue
    const lead = pick(R.trees, (i + hash(seed, 3)) / Math.max(1, count(R.groves.n, 6)) % 1), kin = R.trees.map((q) => q[0]).filter((q) => q.slice(0, 4) === lead.slice(0, 4)), n = R.groves.of[0] + Math.floor(hash(i, seed, 22) * (R.groves.of[1] - R.groves.of[0] + 1)), step = 2 * crown[lead][2] * R.groves.apart
    for (let j = 0; j < n; j++) { const a = j * 2.4 + hash(i, seed, 23) * 6, o = step * 0.62 * Math.sqrt(j) * (0.85 + 0.3 * hash(j, i, seed)), x = c[0] + Math.sin(a) * o * 1.25, z = c[1] + Math.cos(a) * o * 0.85, piece = hash(j, i, seed + 4) < 0.14 ? pick(R.trees, hash(j, i, 9)) : kin[Math.floor(hash(j, i, 7) * kin.length)]; if (inside(x, z) && clear(trees, x, z, step * 0.5) && clear(rocks, x, z, 0.4)) trees.push({ piece, x, z, yaw: hash(j, i, 8) * 6.28, grove: i }) }
  }
  for (let i = 0; i < count(R.lone, 7); i++) { const [x, z] = spot(i, 31), piece = pick(R.trees, hash(i, seed, 32)); if (inside(x, z) && clear(trees, x, z, 5) && clear(rocks, x, z, 0.4)) trees.push({ piece, x, z, yaw: hash(i, 4) * 6.28 }) }
  // cover in drifts: whole stretches of one kind, thick by the trees and rocks, with bare turf between
  const S = 2.35; for (let j = 0; j * S * 0.86 < D; j++) for (let i = 0; i * S < W; i++) {
    const x = area.x0 + (i + (j % 2) / 2 + 0.7 * (hash(i, j, seed) - 0.5)) * S, z = z0 + (j + 0.7 * (hash(j, i, seed + 1) - 0.5)) * S * 0.86; if (!inside(x, z) || !clear(rocks, x, z, 0.2)) continue
    const close = [...trees, ...rocks].some((q) => Math.hypot(q.x - x, q.z - z) < 3.4) ? 0.2 : 0, p = thick(x, z, seed); if (p + close < 0.5 + (0.5 - R.cover.hides) * 0.85 || hash(i, j, 77) > thin) continue
    const kind = pick(R.cover.kinds, Math.max(0, Math.min(1, 0.5 + (0.75 * patchy(x / 7 + 40, z / 5.5, seed + 5) + 0.25 * hash(i, j, 5) - 0.5) * 1.9))), d = down(x, z); cover.push({ piece: coverFor(kind, d.grade), x, z, yaw: d.grade < 0.08 ? hash(i, j, 6) * 6.28 : d.yaw, ...(hash(i, j, 8) < 0.5 && { flip: true }) })
  }
  return [...trees, ...rocks, ...cover].map(({ r, grove, ...q }) => ({ ...q, y: height(q.x, q.z) }))
}
// Slim trees and hanging plants along a wall top: from a to b as you look at its face, y = the ground it holds up. The trees stand on the cap.
export function edging({ hill, a, b, y, seed = 1, trees = true }) {
  const E = recipes[hill].edge, L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-e[1], e[0]), at = (s, d) => ({ x: a[0] + e[0] * s + e[1] * d, z: a[1] + e[1] * s - e[0] * d, yaw }), out = []
  for (let s = 1.3, i = 0; s < L - 1.2; s += 2.5, i++) if (hash(i, seed, 41) < 0.68) out.push({ piece: pick(E.caps, hash(i, seed, 42)), ...at(s, 0), y: y + 0.16, ...(hash(i, seed, 43) < 0.5 && { flip: true }) })
  if (trees) for (let s = E.step * 0.5, i = 0; s < L - 1; s += E.step * (0.75 + 0.5 * hash(i, seed, 44)), i++) out.push({ piece: pick(E.kinds, hash(i, seed, 45)), ...at(s, 1.05), y: y + 0.16 })
  return out
}
// ------------------------------------------------------------ solid parts: [u, v, width, depth, from, to, turn]. Trunks only; cover can be walked through.
const post = (w, h) => [[0, 0, w, w, -0.5, h]]
const boxes = {
  pineA: post(0.8, 9), pineB: post(0.8, 8), pineSmallA: post(0.6, 5.6), pineSmallB: post(0.6, 5), cypressA: post(0.9, 9), cypressB: post(0.8, 6.5), cypressSlim: post(0.6, 5.5), oliveA: post(0.7, 2.2), oliveB: post(0.7, 2.2), holmA: post(0.9, 3.4), holmB: post(0.9, 3.8), plane: post(1.1, 5), fig: post(0.55, 2), pomegranate: post(0.55, 2), laurel: post(0.7, 4), willow: post(0.65, 1.7),
  rockLow: [[-0.6, 0, 3.4, 2.1, -1, 1.1], [1.5, 0.35, 1.8, 1.6, -1, 0.55]], rockTall: [[0, 0, 2.3, 2, -1, 3], [1.35, 0.55, 1.4, 1.2, -1, 0.9]], rockLedge: [[-0.5, -0.35, 4.1, 1.7, -1, 1.9], [1.6, 0.2, 1.9, 1.4, -1, 1.2]], boulders: [[-0.85, 0.1, 1.5, 1.3, -1, 0.85], [0.75, -0.25, 1.2, 1.1, -1, 0.65]],
  cave: [[-2.2, -2.2, 1.7, 5.6, -1, 3], [2.2, -2.2, 1.7, 5.6, -1, 3], [0, -3.3, 3, 3.4, -1, 3.4]], quarry: [[0, -4.6, 7, 4.8, -1, 2.6], [-3, -0.9, 1.2, 2.8, -1, 1.8], [3, -0.9, 1.2, 2.8, -1, 1.5], [1.2, -1.2, 1.3, 0.8, 0, 1.2], [-1.3, 0.1, 1.2, 0.8, 0, 0.6, -0.5]],
  capLow: [], capTrail: [], crevice: [], cabbages: [], beans: [[0, 0, 1.3, 3.6, 0, 2.4]], pergola: [-2, 2].flatMap((x) => [-1.4, 1.4].map((z) => [x, z, 0.3, 0.3, 0, 2.8])), vines: [[0, 0, 5, 0.4, 0, 1.8]], vineTree: post(0.6, 3.2), orchard: [[-2, 1.2, 0.5, 0.5, 0, 1.8], [1.9, 1.5, 0.5, 0.5, 0, 1.8], [0.3, -1.7, 0.5, 0.5, 0, 1.8]], hives: [[0, 0, 3.1, 1, 0, 1.3]], priapus: post(0.8, 2.2), well: [[0, 0, 1.7, 1.7, 0, 0.95], [-0.95, 0, 0.3, 0.3, 0, 2.5], [0.95, 0, 0.3, 0.3, 0, 2.5]], cistern: [[0, 0, 2.9, 2.1, 0, 0.9]], fence: [[0, -0.03, 3, 0.2, 0, 1.35]], rubble: [[0, 0, 4, 0.6, 0, 1]], rubbleGap: [[-1.5, 0, 1, 0.6, 0, 0.9], [1.5, 0, 1, 0.6, 0, 0.9]],
}
// ------------------------------------------------------------ the gallery
const soft = (t) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q) }
export const bank = { mixed: { x0: -26, x1: 26, z0: -34, z1: 14 }, sides: { x0: -17, x1: 17, z0: -18, z1: 8 }, hills: { x0: -91, x1: 91, z0: -40, z1: 14 } }
export const bankAt = (k, x, z) => k === 'sides' ? Math.max(0, 3 - z) * 0.7 * soft((17 - Math.abs(x)) / 2.5) * soft((z + 18) / 6) - 0.02 : ((k === 'hills' ? 13 : 10) * soft((10 - z) / 34) + (k === 'mixed' ? 0.8 * Math.sin(x / 7) * soft((8 - z) / 8) : 0)) * soft(((k === 'hills' ? 91 : 26) - Math.abs(x)) / 7) * soft((z + (k === 'hills' ? 40 : 34)) / 8) - 0.02
// the ground's colour under the gallery's plants
export const underAt = (k, x, z) => { const i = Math.max(0, Math.min(6, Math.floor((x + 91) / 26))), hill = k === 'hills' ? Object.keys(recipes)[i] : 'quirinal', t = k === 'sides' || z > 9 ? 0 : drift(hill, x, z, k === 'hills' ? 3 + i : 5); const g = 0x94aa62, u = recipes[hill].under, c = (s) => Math.round(((g >> s) & 255) * (1 - t) + ((u >> s) & 255) * t); return (c(16) << 16) | (c(8) << 8) | c(0) }
const view = (from, aim, fit, wide, o) => ({ from, aim, fit, wide, ...o })
const p = (piece, x, z = 0, yaw = 0, o) => ({ piece, x, z, yaw, ...o })
const chain = (x, z, y, yaw, list) => list.map((q) => { const [piece, flip] = [].concat(q), [a, c] = joins[piece], f = flip ? -1 : 1, C = Math.cos(yaw), Z = Math.sin(yaw), at = (u, v) => [u * f * C + v * Z, -u * f * Z + v * C], s = at(a[0], a[1]), e = at(c[0], c[1]), one = { piece, x: x - s[0], z: z - s[1], y, yaw, ...(flip && { flip: true }) }; x = one.x + e[0]; z = one.z + e[1]; y += c[2]; yaw += c[3] * f; return one })
const MIX = (x, z) => bankAt('mixed', x, z), way = (x, z) => Math.abs(x - 3 * Math.sin(z / 9)) > 2.4
const mixed = [{ piece: 'bank', x: 0, z: 0 }, ...planting({ hill: 'quirinal', area: { x0: -23, x1: 23, z0: -26, z1: 8 }, height: MIX, free: way, seed: 5 })]
const BAY = 26, ORDER = Object.keys(recipes), hills = [{ piece: 'hills', x: 0, z: 0 }, ...ORDER.flatMap((hill, i) => { const x0 = -91 + i * BAY; return planting({ hill, area: { x0: x0 + (i ? 1 : 5), x1: x0 + BAY - (i < 6 ? 1 : 5), z0: -32, z1: 9 }, height: (x, z) => bankAt('hills', x, z), seed: 3 + i }) })]
const S = (piece, x, z, y = 0, yaw = 0, o) => ({ of: 'scalae', piece, x, z, y, yaw, ...o })
// a terrace 2.6 up with a stair, and one 3.9 above it
const terrace = [
  ...[-12.9, 12.9].map((x) => S('wall20_2', x, 0)), S('stair5_8', 0, 7.2), S('land5', 0, 4.4, 1.3), S('stair5_8', 0, 1.6, 1.3), ...[-12.5, 12.5].map((x) => S('rough20_3', x, -14, 2.6)), S('wall5_3', 0, -14, 2.6),
  { piece: 'terraces', x: 0, z: 0 },
  ...edging({ hill: 'palatine', a: [-22.5, 0], b: [-3.4, 0], y: 2.6, seed: 2 }), ...edging({ hill: 'quirinal', a: [3.4, 0], b: [22.5, 0], y: 2.6, seed: 4 }), ...edging({ hill: 'palatine', a: [-22.5, -14], b: [22.5, -14], y: 6.5, seed: 7 }),
  p('cabbages', -7, -7, 0, { y: 2.6 }), p('beans', -10.4, -7, 0, { y: 2.6 }), p('pergola', -16.5, -7.5, 0, { y: 2.6 }), p('vines', 8, -5.5, 0, { y: 2.6 }), p('vines', 13, -5.5, 0, { y: 2.6 }), p('vines', 8, -8, 0, { y: 2.6 }), p('vines', 13, -8, 0, { y: 2.6 }), p('well', 4.4, -9.6, 0.3, { y: 2.6 }), p('priapus', 16.6, -4.6, 0.2, { y: 2.6 }), p('hives', 19.6, -10.6, 0, { y: 2.6 }),
  p('pineA', -14, -21, 1, { y: 6.5 }), p('pineB', -7, -23, 2, { y: 6.5 }), p('pineSmallA', 6, -20.5, 0, { y: 6.5 }), p('pineA', 14, -23, 3, { y: 6.5 }), p('crevice', -6, -14, 0, { y: 4.4 }), p('crevice', 7.4, -14, 0, { y: 5 }), p('crevice', -9, 0, 0, { y: 1.3 }), ...[-19, -16.4, 9, 11.6].map((x, i) => p(['acanthus', 'myrtle', 'flowers', 'shrub'][i], x, 1.8)), p('oliveA', 18.5, 4.5), p('fig', -19.5, 5),
]
const coverRow = (g, z) => covers.map((k, i) => p(k + g, -12.6 + i * 3.6, z + (g === '_steep' ? 0 : 0)))
export default {
  r: 14, views: [view([0.3, 0.25, 1], 4, 20, 34)],
  kinds: [
    { name: 'Umbrella pines and cypresses', r: 22, put: [p('pineA', -9, 0), p('pineB', 0.6, -3), p('pineSmallA', -3.6, 5, 0.4), p('pineSmallB', 4.4, 4.6), p('cypressA', 8, 0), p('cypressB', 10.8, 1.6), p('cypressSlim', 13, 3)], views: [view([0.2, 0.2, 1], [1, 5.6, 0], 27, 44), view([-0.1, -0.06, 1], [-6, 6, 2], 14, 30), view([0.1, 0.4, 1], [10.4, 3.6, 1.6], 10, 24)], people: [[-6.6, 6.5, 0.4], [1.4, 6, -0.3], [9.2, 5, 0.3]] },
    { name: 'Olive, holm oak, plane, fig, pomegranate, laurel, willow', r: 24, put: [p('holmA', -12, -4), p('holmB', -5.4, -5), p('plane', 3.4, -6), p('willow', 11.4, -4), p('oliveA', -12.6, 5), p('oliveB', -7, 5.4), p('fig', -1.4, 5.2), p('pomegranate', 4, 5.2), p('laurel', 8.2, 4.6), p('laurel', 10.4, 5, 2)], views: [view([0.15, 0.36, 1], [-0.6, 3.4, 0], 32, 46), view([-0.1, 0.2, 1], [-8, 2.6, 4], 14, 28), view([0.2, 0.2, 1], [4.6, 2.8, 4], 14, 28)], people: [[-9.6, 7.6, 0.4], [1.4, 7.6, -0.3], [9.4, 7.4, 0.2]] },
    { name: 'Ground cover', r: 20, put: [{ piece: 'lawn', x: 0, z: 0 }, ...covers.map((k, i) => p(k, -5.7 + (i % 4) * 3.8, i < 4 ? 3.4 : -1.4))], views: [view([0.1, 0.5, 1], [0, 0.4, 1], 17, 26), view([0, 0.25, 1], [-3.8, 0.6, 3], 8.6, 18), view([0, 0.25, 1], [3.8, 0.6, 3], 8.6, 18)], people: [[0, 6.4, 0.3], [-3.8, 1.2, 0.2]] },
    { name: 'Gardens', r: 20, put: [p('cabbages', -7.6, 5), p('beans', -4.2, 5), p('hives', 0.4, 4.6), p('priapus', 3.6, 4.6), p('well', 7.6, 5), p('pergola', -7.4, -1.4), p('vines', -1, 0.6), p('vines', -1, -1.9), p('cistern', 4.4, -0.4), p('vineTree', 7.4, -1.4), p('orchard', -6.6, -8.4), p('rubble', 0, -7), p('rubbleGap', 4, -7), p('fence', 8, -7), p('fence', 11, -7)], views: [view([0.1, 0.62, 1], [0, 0.8, -1], 23, 32), view([0, 0.32, 1], [-6, 0.8, 5], 8, 17), view([0, 0.32, 1], [4, 1, 5], 11, 20), view([0.1, 0.3, 1], [-5, 1.4, -1.4], 12, 22), view([0, 0.3, 1], [5.6, 1.2, -1], 11, 22), view([0.1, 0.45, 1], [2, 1, -7.6], 22, 30)], people: [[2, 7, 0.4], [-7.4, 1.6, 0.2], [5.9, 3.2, 2.6]] },
    { name: 'Rock on a bank of 35 degrees', r: 24, put: [{ piece: 'sides', x: 0, z: 0 }, ...[['rockLow', -11, -5], ['rockTall', -4.6, -7], ['rockLedge', 2.2, -6], ['boulders', 8.6, -4.4], ['cave', -8, 3.6], ['quarry', 6, 5.7]].map(([k, x, z]) => p(k, x, z, 0, { y: bankAt('sides', x, z) })), ...covers.slice(0, 7).map((k, i) => p(k + '_steep', -13 + i * 4.2, -10.4, 0, { y: bankAt('sides', -13 + i * 4.2, -10.4) }))], views: [view([0.15, 0.24, 1], [0, 4, -2], 30, 42), view([-0.2, 0.16, 1], [-8, 2, 1], 13, 26), view([0.25, 0.22, 1], [5.6, 2, 1], 14, 26)], people: [[-5.4, 7, 0.4], [1.8, 6.6, -0.2]] },
    { name: 'Paths: worn earth, logs, stone treads', r: 16, put: [{ piece: 'lawn', x: 0, z: 0 }, ...chain(-6, 7, 0, 0, ['path', 'pathBend', 'pathWorn', ['pathBend', 1], 'path']), ...chain(1.6, 5, 0, 0, ['logs', 'logs']), ...chain(6, 5, 0, 0, ['treads', 'treads', 'path12'])], views: [view([0.2, 0.55, 1], [0, 0.4, 0], 19, 28), view([0.15, 0.35, 1], [3.6, 0.6, 3], 9, 20)], people: [[-6, 5, 0.3], [1.6, 3, 0.2, 0.36], [6, 1, 0.2, 0.98]] },
    { name: 'A planted slope: the Quirinal', r: 34, put: mixed, views: [view([0.12, 0.3, 1], [0, 4, -6], 44, 60), view([0.06, 0.29, 1], [0.5, 2.6, 1], 11, 24), view([0.5, 0.1, 1], [-4, 4, -8], 26, 44)], people: [[0.5, 1, N, MIX(0.5, 1)], [-6, 9.5, 0.4], [-2.4, -12, N, MIX(-2.4, -12)]] },
    { name: 'Terrace edges, with walls and stairs', r: 34, put: terrace, views: [view([0.12, 0.26, 1], [0, 4, -4], 34, 56), view([0.06, 0.29, 1], [0.6, 3.4, 4.4], 11, 26), view([-0.25, 0.3, 1], [-11, 3.2, -4], 17, 30), view([0.3, 0.3, 1], [13, 3.4, -4], 17, 30)], people: [[0.6, 4.4, N, 1.33], [4, -3.4, 0.4, 2.6], [-6, 6, 2.8], [-13.4, -5, 0.4, 2.6]] },
    { name: 'The seven hills, side by side', r: 100, put: hills, views: [view([0.05, 0.3, 1], [0, 5, -10], 120, 190), ...ORDER.map((_, i) => view([0.05, 0.3, 1], [-78 + i * BAY, 5, -8], 30, 44))], people: ORDER.map((_, i) => [-78 + i * BAY, 11.5, 0.3]) },
  ],
  boxes, floor,
}
