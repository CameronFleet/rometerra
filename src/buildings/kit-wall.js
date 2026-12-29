// The outer wall (Aurelian's, from AD 271; tools/street/sources/kit-wall.md) for kit-view.js: which piece stands where. The places are
// world.js's own (ramparts, gateWalls, gateSites), so are the ground they close and the openings. Heights are true ones.
//   -> [{ x, y, z, r, small, tint, parts: [{ k, x, y, z, yaw, sx, sy, sz, lean }], box: what fades and what the camera meets }]
import { elevation, gateNames, ramparts, walls } from '../map/geography.js'
import { gateSites, gateWalls, hiddenRamparts, wallBay, walkable, GATE } from '../city/world.js'
// The way back to the old drawing (landscape.js): `on = false` for all of it, or a gate's name in `old`.
export const on = true
export const old = [] // ['Appia', ...]
export const TALL = 7.6, DEEP = 3.6 // the wall: its battlements' top, its thickness
const LONG = 8, APART = 31 // a piece's own length; about a hundred Roman feet from tower to tower
const BRICKS = [0xe8ae80, 0xdfa172, 0xeeb98c, 0xd6986c, 0xe3a877], STONES = [0xfff0cc, 0xf8e4bc, 0xfff4da, 0xf0dcb2]
const roll = (x, z, n) => { const v = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453; return v - Math.floor(v) }
// Each gate as Aurelian left it, before Honorius raised them all: its middle, its towers (on the left and the right pier, seen from
// outside: a piece, or [piece, height, depth] where the two differ), how high they are drawn, and its colours.
const GREAT = { middle: 'five', towers: ['dressed', 'dressed'] }
export const forms = {
  Flaminia: { ...GREAT, stone: 0xfff4da },
  Appia: { ...GREAT, stone: 0xfbe6b8, high: 1.05 },
  Ostiensis: { middle: 'three', towers: ['dressed', 'dressed'], high: 0.97, brick: 0xeeb98c },
  Portuensis: { middle: 'three', towers: ['dressed', 'dressed'], brick: 0xd6986c, stone: 0xf0dcb2 },
  Salaria: { middle: 'three', towers: [['round', 0.97, 0.94], ['round', 1.07, 1.04]] },
  Nomentana: { middle: 'five', towers: ['square', ['round', 1.02]], high: 0.98, brick: 0xdfa172, stone: 0xf0dcb2 },
  Latina: { middle: 'five', towers: ['round', 'round'], high: 0.97, stone: 0xf0d8a8 },
  Asinaria: { middle: 'plain', towers: ['square', 'square'] },
  Aurelia: { middle: 'plain', towers: ['square', 'square'], high: 0.94, brick: 0xd6986c },
  Ardeatina: { middle: 'postern', towers: [['square', 0.86], null], brick: 0xeeb98c, stone: 0xfff0cc },
  Tiburtina: { middle: 'aqueduct', towers: ['square', 'square'], high: 1.04, stone: 0xf8e4bc },
  Praenestina: { middle: 'claudian', towers: [], stone: 0xfff0cc },
  Pinciana: { middle: 'postern', towers: [null, ['square', 0.9, 0.86]] },
  Metrovia: { middle: 'postern', towers: [] },
  Septimiana: { middle: 'postern', towers: [], brick: 0xf6dca6, stone: 0xfff4da },
  'Aurelia nova': { middle: 'plain', towers: ['round', 'round'], brick: 0xe3a877 },
}
const TOPS = { five: 12, three: 11.9, plain: 10.6, postern: 9.9, aqueduct: 12.2, claudian: 14.2, dressed: 13.6, round: 12.6, square: 12.4 }
// Which side is the city: inside the wall's own line (the one across the river ends at the bank on both sides).
const inside = (line, x, z) => { let odd = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const [a, b] = line[i], [c, d] = line[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd } return odd }
const lineOf = (x, z) => { let best = null; for (const line of walls) for (let i = 1; i < line.length; i++) { const [a, b] = line[i - 1], dx = line[i][0] - a, dz = line[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))), d = Math.hypot(a + dx * t - x, b + dz * t - z); if (!best || d < best.d) best = { d, line } } return best.line }
// The turn that brings +z to the outside.
export function outward(x, z, yaw) {
  const line = lineOf(x, z), at = (s) => inside(line, x + Math.sin(yaw) * s, z + Math.cos(yaw) * s)
  return at(9) && !at(-9) ? yaw + Math.PI : yaw
}
// A stretch from a to b (two points on the ground), and whatever stands on it.
function stretch(a, b, tint, n) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, line = Math.atan2(a[1] - b[1], b[0] - a[0]), yaw = outward(x, z, line)
  const half = l < 5.2, sx = l / (half ? 4 : LONG), ya = elevation(...a), yb = elevation(...b), y = (ya + yb) / 2, up = ((yb - ya) / l) * (yaw === line ? 1 : -1)
  return { x, y: y + 4, z, r: 6, small: 1.6, tint, yaw, line, l, a, b, ground: y, parts: [{ k: half ? 'wall-half' : 'wall-' + 'aabc'[Math.floor(roll(x, z, n) * 4)], x, y, z, yaw, sx, sy: 1, sz: 1, lean: up }],
    boxes: [{ x, z, w: l, d: DEEP, h: TALL + Math.abs(yb - ya) / 2, base: Math.min(ya, yb), yaw }] }
}
// How many whole metres of open ground a box there would stand on: the closed ground is the game's own, and stays as it is.
function onOpen(x, z, yaw, u0, u1, v0, v1) {
  const c = Math.cos(yaw), s = Math.sin(yaw), cells = new Set()
  for (let u = u0 + 0.3; u <= u1 - 0.2; u += 0.5) for (let v = v0 + 0.3; v <= v1 - 0.2; v += 0.5) { const i = Math.round(x + u * c + v * s), j = Math.round(z - u * s + v * c); if (walkable(i, j)) cells.add(i * 8192 + j) }
  return cells.size
}
const towerOpen = (x, z, yaw) => onOpen(x, z, yaw, -3.1, 3.1, -1.9, 3)
function addTower(o, x, z, yaw, tint) {
  const y = elevation(x, z)
  o.parts.push({ k: 'wall-tower', x, y, z, yaw, sx: 1, sy: 1, sz: 1 })
  o.boxes.push({ x: x + Math.sin(yaw) * 0.55, z: z + Math.cos(yaw) * 0.55, w: 6.2, d: 4.9, h: 11.6, base: y, yaw })
  Object.assign(o, { r: 9.5, y: y + 5, small: 1.25, tower: true })
  o.tint = tint
}
export const takes = () => false
export function places() {
  if (!on) return []
  const shown = ramparts.filter((q) => wallBay(q) && !hiddenRamparts.has(q)), at = new Map(shown.map((q, i) => [q, i]))
  // Runs: stretches that follow one another along the line, with no gap.
  const runs = []
  let was = null
  for (const q of ramparts) {
    if (!at.has(q)) { was = null; continue }
    const l = q.width - 0.4, c = Math.cos(q.yaw), s = -Math.sin(q.yaw), a = [q.x - (c * l) / 2, q.z - (s * l) / 2], b = [q.x + (c * l) / 2, q.z + (s * l) / 2]
    if (was && Math.hypot(was.b[0] - a[0], was.b[1] - a[1]) < 0.5) (was.b = a), runs.at(-1).push({ a, b })
    else runs.push([(was = { a, b })])
    was = runs.at(-1).at(-1)
  }
  const things = [], joined = gateWalls.flatMap((g) => [-1, 1].map((s) => [g.x + (Math.cos(g.yaw) * s * (g.width - 0.6)) / 2, g.z - (Math.sin(g.yaw) * s * (g.width - 0.6)) / 2]))
  const free = (p) => !joined.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5) && !gateSites.some((g) => Math.hypot(p[0] - g.x, p[1] - g.z) < 11 * g.scale + 3)
  for (const run of runs) {
    // The line closes on itself: its last stretch meets the first.
    const list = run.map(({ a, b }, i) => stretch(a, b, null, i)), n = list.length
    // Towers stand where the line turns and where it ends; between them at even distances.
    const posts = [0, ...list.slice(1).map((o, i) => (Math.abs(Math.sin(o.line - list[i].line)) > 0.12 ? i + 1 : -1)).filter((i) => i > 0), n]
    let hue = BRICKS[Math.floor(roll(run[0].a[0], run[0].a[1], 2) * 5)]
    for (let p = 0; p < posts.length - 1; p++) {
      const from = posts[p], to = posts[p + 1], gaps = Math.max(1, Math.round(((to - from) * LONG) / APART))
      for (let g = 0; g < gaps; g++) {
        const i0 = from + Math.round(((to - from) * g) / gaps), i1 = from + Math.round(((to - from) * (g + 1)) / gaps)
        const tint = [hue, STONES[Math.floor(roll(i0, run[0].a[0], 3) * 4)], 0xffffff]
        for (let i = i0; i < i1; i++) list[i].tint = tint
        // A tower on the joint before stretch i0, or up to six metres on, where it stands on closed ground only
        // (at a turn: on the joint; at the run's own ends: just inside them).
        if (i0 > 0 || free(run[0].a)) {
          const o = list[i0], turn = i0 ? list[i0 - 1] : o, ends = i0 === from, spots = []
          if (ends) spots.push([o, i0 ? 0 : 3.1 / o.l, Math.atan2(Math.sin(o.yaw) + Math.sin(turn.yaw), Math.cos(o.yaw) + Math.cos(turn.yaw))])
          else for (const [q, k] of [[o, 0], [o, 0.25], [turn, 0.75], [o, 0.5], [turn, 0.5], [o, 0.75], [turn, 0.25]]) spots.push([q, k, q.yaw])
          let best = null
          for (const [q, k, yaw] of spots) { const x = q.a[0] + (q.b[0] - q.a[0]) * k, z = q.a[1] + (q.b[1] - q.a[1]) * k, open = towerOpen(x, z, yaw); if (!best || open < best.open) best = { q, x, z, yaw, open } }
          addTower(best.q, best.x, best.z, best.yaw, tint)
        }
        const by = list[i0 + 1]
        if (i1 - i0 > 2 && !by.tower && roll(i0, i1 + run[0].a[1], 8) < 0.45 && !onOpen(by.x, by.z, by.yaw, -3.4, 3, -3.3, -1.8)) list[i0 + 1].parts.push({ ...list[i0 + 1].parts[0], k: 'wall-steps', sx: 1, lean: 0, y: list[i0 + 1].ground })
        hue = BRICKS[Math.floor(roll(i1, run[0].a[1], 4) * 5)]
      }
    }
    const end = list[n - 1]
    if (free(end.b) && n > 1) { const k = 1 - 3.1 / end.l; if (!end.tower) addTower(end, end.a[0] + (end.b[0] - end.a[0]) * k, end.a[1] + (end.b[1] - end.a[1]) * k, end.yaw, end.tint) }
    things.push(...list)
  }
  // From the piers of the gates (and of the arches in the wall's line) to the next stretch.
  for (const g of gateWalls) {
    const l = g.width - 0.3, n = Math.max(1, Math.round(l / LONG)), c = Math.cos(g.yaw), s = -Math.sin(g.yaw), P = (t) => [g.x + c * l * (t - 0.5), g.z + s * l * (t - 0.5)]
    for (let i = 0; i < n; i++) things.push(stretch(P(i / n), P((i + 1) / n), [BRICKS[Math.floor(roll(g.x, g.z, 6) * 5)], STONES[1], 0xffffff], i))
  }
  gateSites.forEach((g, i) => old.includes(gateNames[i]) || things.push(gate(g, forms[gateNames[i]], gateNames[i])))
  return things.map((o, i) => {
    const xs = o.boxes.flatMap((b) => [b.x - b.w / 2, b.x + b.w / 2]), zs = o.boxes.flatMap((b) => [b.z - b.w / 2, b.z + b.w / 2]), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
    return { x: o.x, y: o.y, z: o.z, r: o.r, small: o.small, tint: o.tint, parts: o.parts, gate: o.gate, height: Math.max(...o.boxes.map((b) => b.h)), box: { id: o.gate ? 'gate-' + o.gate : 'wall-' + i, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, h: Math.max(...o.boxes.map((b) => b.h)), boxes: o.boxes } }
  })
}
function gate(g, form, name) {
  const { x, z, scale: s } = g, yaw = outward(x, z, g.yaw), c = Math.cos(yaw), n = Math.sin(yaw), y = elevation(x, z), high = form.high ?? 1, out = 8 * s
  const at = (u) => ({ x: x + u * c, z: z - u * n }), part = (k, u, tall, deep = 1) => ({ k, ...at(u), y, yaw, sx: s, sy: s * tall, sz: s * deep })
  const parts = [part('wall-gate-' + form.middle, 0, 1)], boxes = [{ x, z, w: 11.6 * s, d: 4.4 * s, up: 7 * s, h: TOPS[form.middle] * s, base: y, yaw, thin: true }]
  for (const side of [-1, 1]) {
    const [kind, own = 1, deep] = [form.towers[side < 0 ? 0 : 1]].flat(), tall = high * own
    if (kind) parts.push(part('wall-flank-' + kind, side * out, tall, deep))
    boxes.push({ ...at(side * out), w: (GATE.pier - GATE.open / 2) * s, d: (kind ? 5.5 : 4.4) * s, h: (kind ? TOPS[kind] * tall : TOPS[form.middle]) * s, base: y, yaw, thin: true })
  }
  return { x, y: y + 6 * s, z, r: 13.5 * s, gate: name, tint: [form.brick ?? BRICKS[0], form.stone ?? STONES[0], 0xffffff], parts, boxes }
}
