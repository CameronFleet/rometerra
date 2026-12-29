// The bridges and the aqueducts on arches for kit-view.js (tools/street/sources/kit-bridges.md): which piece stands where.
// Decks, banks and the aqueducts' line are the game's own (geography.js); heights are true ones, as in kit-wall.js.
import { aqueducts, bridgeNames, decks, elevation, island, near, segments, water } from '../map/geography.js'
import { freeLot } from '../city/world.js'
import { roadwayAt } from '../map/viae.js'
// The way back to the old drawing (landscape.js): false for the bridges or the aqueducts.
export const on = { bridges: true, aqueducts: true }
const LONG = 8, TIMBER = 4.8, STEP = 11, PIER = 2.3, TOP = 12.8 // the pieces' own measures
const STONE = 0xe6d3ab, BRICK = [0xdda67d, 0xd49a72, 0xe2ae88], ROUGH = 0xc9b28a
// arches: how many the sources give (sure or not: see the sheet); piece: its spans.
export const about = {
  Aelius: { arches: 3, stone: 0xefdfbb }, Neronianus: { arches: 5, stone: 0xddc79c }, Aurelius: { arches: 4, stone: 0xe6d3ab },
  Fabricius: { arches: 2, stone: 0xeedcb4, piece: 'railed', pier: 'flood', herms: true }, Cestius: { arches: 1, stone: 0xeedcb4 },
  Aemilius: { arches: 7, stone: 0xd8c190 }, Theodosius: { timber: true }, // (drawn as the old Sublician bridge, on piles)
}
// Where a deck crosses open water: [from, to] along it (as landscape.js has always cut it: SPAN from the river's middle, not on the island).
const isle = (x, z) => Math.hypot((x - island[0]) / 35, (z - island[1] - (x - island[0]) * 0.45) / 13.6) < 0.96
export function crossings({ x, z, dx, dz, length }) {
  const list = []
  let from = null
  for (let t = -length / 2; t <= length / 2 + 0.5; t += 0.5) {
    const on = t <= length / 2 && near(water, x + t * dx, z + t * dz, 18.6) && !isle(x + t * dx, z + t * dz)
    if (on && from === null) from = t
    if (on || from === null) continue
    if (t - 0.5 - from > 4) list.push([from, t - 0.5])
    from = null
  }
  return list
}
const inRoad = (x, z) => [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([a, b]) => roadwayAt(x + a, z + b))
export const takes = () => false
export function places() {
  const things = []
  const add = (o, r, up, tint, parts, more = {}) => things.push({ x: o[0], y: elevation(...o) + up, z: o[1], r, tint: [tint, 0xffffff, 0xffffff], parts, ...more })
  if (on.bridges) decks.forEach((q, i) => {
    const how = about[bridgeNames[i]], yaw = -q.angle, P = (t) => [q.x + t * q.dx, q.z + t * q.dz]
    const part = (k, t, more) => { const p = P(t); return { k: 'bridges-' + k, x: p[0], y: elevation(...p), z: p[1], yaw, sx: 1, sy: 1, sz: 1, ...more } }
    for (const [a, b] of crossings(q)) {
      const l = b - a, n = how.timber ? Math.round(l / TIMBER) : how.arches, own = how.timber ? TIMBER : LONG
      for (let j = 0; j < n; j++) {
        const u = a + (l * j) / n, v = u + l / n, m = (u + v) / 2, yu = elevation(...P(u)), yv = elevation(...P(v))
        const parts = [part(how.timber ? 'timber' : how.piece || 'span', m, { sx: l / n / own, y: (yu + yv) / 2, lean: (yv - yu) / (l / n) })]
        if (j && !how.timber) parts.push(part(how.pier || 'pier', u))
        if (how.herms) for (const t of j ? [u] : [u + 0.6, b - 0.6]) parts.push(part('herm', t))
        add(P(m), Math.hypot(l / n / 2, 8) + 1, 0.5, how.timber ? 0xffffff : how.stone, parts, { small: 1.5 })
      }
      for (const [t, s] of [[a, -1], [b, 1]]) add(P(t + s * 0.5), 7.5, 0.5, how.timber ? 0xb3a583 : how.stone, [part('bank', t + s * 0.5)], { small: 2 })
    }
  })
  // The Claudia with Nero's branch over the Caelian, and the Antoniniana: a pier wherever the ground is free for two, an arch between them.
  let n = 0
  if (on.aqueducts) for (const q of segments(aqueducts.slice(3, 5))) {
    const count = Math.ceil(q.l / STEP), step = q.l / count, line = Math.atan2(-q.dz, q.dx), P = (i) => [q.x + q.dx * i * step, q.z + q.dz * i * step]
    const stands = Array.from({ length: count + 1 }, (_, i) => { const p = P(i); return i < count && freeLot(...p, 8, 8) && !inRoad(...p) && !near(water, ...p, 17) })
    const stone = n === 0, colour = stone ? ROUGH : BRICK[n % 3]
    n++
    for (let i = 0; i < count; i++) {
      if (!stands[i] || !(stands[i - 1] || stands[i + 1])) continue // (a pier alone looks like a chimney)
      const p = P(i), y = elevation(...p), parts = [{ k: 'bridges-aqpier', x: p[0], y, z: p[1], yaw: line, sx: 1, sy: 1, sz: 1 }], boxes = [{ x: p[0], z: p[1], w: PIER, d: 2.1, h: TOP, yaw: line, base: y, thin: true }]
      if (stands[i + 1]) {
        const e = P(i + 1), h = elevation(...e), m = P(i + 0.5), gap = step - PIER
        parts.push({ k: 'bridges-aqspan', x: m[0], y: (y + h) / 2, z: m[1], yaw: line, sx: gap / (STEP - PIER), sy: 1, sz: 1, lean: (h - y) / step })
        boxes.push({ x: m[0], z: m[1], w: gap, d: 2.1, up: 8.5, h: TOP, yaw: line, base: (y + h) / 2, thin: true })
      }
      const m = parts.length > 1 ? P(i + 0.4) : p, c = Math.abs(q.dx), s = Math.abs(q.dz), w = parts.length > 1 ? step + PIER : PIER
      add(m, parts.length > 1 ? 9.5 : 7.5, TOP / 2, colour, parts, { aqueduct: true, height: TOP, small: 1.3, box: { id: 'aqueduct-' + things.length, x: m[0], z: m[1], w: w * c + 2.3, d: w * s + 2.3, h: TOP, boxes } })
    }
  }
  return things
}
