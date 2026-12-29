// The houses with shops of Rome's streets (22 Dec 2026): which model stands on which lot, how it is turned, stretched and
// coloured, what trade it shows and what is written over it. Plain data worked out from the lots (world.js), the same on
// every visit; drawn by houses-view.js. Lots, doors, counters and walls to walk into are world.js's and do not change.
import { plain } from '../map/extent.js'
import { shops, objects, opens } from '../city/world.js'
import { toWorld, toLocal } from '../city/streetplan.js'
import { plan, turned } from './house-kit.js'
import { PLAN, WITH } from '../city/city-plan.js'
import { elevation } from '../map/geography.js'
import { Squares } from '../city/squares.js'

// ---- Which lots have the new houses so far: the Forum, the Subura up to the top of its valley, and the
// streets round them. The rest keep the old ones. The line runs where the fewest houses stand near each other across it.
export const covered = (x, z) => !!PLAN || (plain(x) > -240 && plain(x) < 335 && plain(z) > -425 && plain(z) < 215)

const WALLS = [0xe6c08c, 0xd99a7a, 0xf0dcb4, 0xdba858, 0xe9cfa6, 0xcf8f66, 0xf2e2c4, 0xdcb48e, 0xe3a878],
  ROOFS = [0xffffff, 0xf2ddd0, 0xffeedd, 0xe6cfc0],
  CLOTH = [0xb5402c, 0x2f7f8c, 0xc9922f, 0x7c2f3a, 0x5f7d3a, 0x35618c]
// For each model: its lot, how like others it looks (its outline), the door to its stairs [u, v], its solid parts [u, v, width, depth, height to the ridge: a roof before Lucius must fade too], where its
// side walls are (left, right), how high they stand, and which side is clear for a bridge.
const MODELS = {
  balcony: { lot: [14, 12], door: [3.15, 4.2], like: 'balcony', awning: 'balconyAwning', tall: 1, solid: [[0, -0.65, 12.6, 9.7, 14.7]], sides: [-6.3, 6.3], eaves: [12.5, 12.5] },
  balconyLow: { lot: [14, 12], door: [3.15, 4.2], like: 'balcony', awning: 'balconyAwning', solid: [[0, -0.65, 12.6, 9.7, 12.1]], sides: [-6.3, 6.3], eaves: [9.8, 9.8] },
  tower: { lot: [14, 12], door: [3.4, 3.3], like: 'tower', awning: 'towerAwning', tall: 1, solid: [[-2, -0.5, 8.4, 9.6, 17.5], [4.3, -1, 4.2, 8.6, 9.4]], sides: [-6.2, 6.4], eaves: [12, 7.8] },
  towerLow: { lot: [14, 12], door: [3.4, 3.3], like: 'tower', awning: 'towerAwning', solid: [[-2, -0.5, 8.4, 9.6, 15], [4.3, -1, 4.2, 8.6, 9.4]], sides: [-6.2, 6.4], eaves: [9.6, 7.8] },
  leaning: { lot: [10, 12], door: [-3.15, 3.6], like: 'gable', awning: 'leaningAwning', solid: [[-0.6, -0.5, 7.8, 8.2, 11], [-1.2, -5.15, 5, 1.1, 2.7]], sides: [-4.5, 0], eaves: [8.8, 0] },
  upright: { lot: [10, 12], door: [-3.15, 3.6], like: 'gable', awning: 'leaningAwning', solid: [[-0.6, -0.5, 7.8, 8.2, 11], [-1.2, -5.15, 5, 1.1, 2.7]], sides: [-4.55, 3.35], eaves: [8.8, 8.8] },
  cottage: { lot: [10, 12], door: [-3.15, 3.6], like: 'gable', awning: 'leaningAwning', solid: [[-0.6, -0.5, 7.8, 8.2, 8.4], [-1.2, -5.15, 5, 1.1, 2.7]], sides: [-4.55, 3.35], eaves: [6, 6] },
}
// The bigger city's own models say these things of themselves (house-kit.js). They stand on their lots as they are, never stretched.
for (const [k, m] of Object.entries(plan)) if (m.solid) {
  const high = Math.max(...m.solid.map((b) => b[5]))
  MODELS[k] = { own: true, lot: [m.w, m.d], door: m.door, like: k, solid: m.solid, sides: [-m.w / 2, m.w / 2], eaves: [high, high], tall: high > 11 ? 1 : 0 }
}
export const models = MODELS
// These end at the eaves (`eaves`), so the camera asks for the roof apart: a low, wide part and a high, narrow one, over all the
// house's tall parts together, or over each of them where a court lies open between.
function roofOf(m, top) {
  const tall = m.solid.filter((b) => b[5] > m.eaves[0] - 0.1), rise = top - m.eaves[0]
  if (rise < 0.4) return []
  const edge = (i, side) => Math[side < 0 ? 'min' : 'max'](...tall.map((b) => b[i] + (side * b[i + 2]) / 2))
  const [u0, u1, v0, v1] = [edge(0, -1), edge(0, 1), edge(1, -1), edge(1, 1)], open = (u1 - u0) * (v1 - v0) > 1.8 * tall.reduce((n, b) => n + b[2] * b[3], 0)
  return (open ? tall : [[(u0 + u1) / 2, (v0 + v1) / 2, u1 - u0, v1 - v0]]).flatMap(([u, v, w, d]) => [[u, v, w, d, m.eaves[0], m.eaves[0] + rise * 0.55], [u, v, w * 0.6, d * 0.6, m.eaves[0], top - 0.1]])
}
// Each sign on the lots (world.js) -> the piece that shows the trade, and what is painted on its board.
const TRADES = {
  PANIS: { piece: 'bread', words: ['PANIS', 'PISTRINA', 'PANIS · CALENS'] },
  OLEVM: { piece: 'oil', words: ['OLEVM', 'OLEVM · SABINVM', 'OLEVM · VIRIDE'] },
  PISCES: { piece: 'fish', words: ['PISCES', 'PISCES · TIBERINI', 'PISCES · GARVM'] },
  HERBAE: { piece: 'herbs', words: ['HERBAE', 'HERBAE · FLORES', 'VNGVENTA · HERBAE'] },
  CAUPONA: { piece: 'tavern', words: ['CAVPONA', 'CAVPONA · VINVM', 'AD · GALLVM'] },
  INSVLA: { piece: 'insula', words: ['INSVLA · FELICVLA', 'CENACVLA · LOCANTVR', 'INSVLA · ARRIANA'] },
  DOMVS: { piece: 'domus', words: ['SALVE · LVCRVM', 'HAVE', 'CAVE · CANEM'], door: true },
  AEDES: { piece: 'shrine', words: ['LARIBVS · SACR', 'MERCVRIO · SACR', 'FORTVNAE · SACR'], door: true },
}
const BOARD = [['#f7dfa8', '#7c2320'], ['#8f2018', '#f0dcb4'], ['#f7eed6', '#1d5468']] // ink and ground
export const words = Object.values(TRADES).flatMap((t) => t.words)
const roll = (x, z, n) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + n * 74.7) * 43758.5453
  return v - Math.floor(v)
}
// The plan's models -> those that are baked so far: the nearest in size and look. (Take a line away as its model arrives.)
const STAND_INS = {
  'insula/low': ['balconyLow', 'towerLow'], 'insula/modest': ['balconyLow'], 'insula/row': ['balconyLow', 'balcony'], 'thermopolium/vine': ['towerLow'], 'thermopolium/rooms': ['upright'], 'thermopolium/row': ['upright'],
  'bakery/row': ['upright'], 'fullonica/row': ['cottage'], 'horreum/oil': ['cottage'], 'domus/old': ['cottage'], 'domus/atrium': ['towerLow', 'balconyLow'], 'domus/garden': ['balconyLow'], 'workshop/row': ['upright'],
}
const modelsFor = (q) => { const k = q.model.split('/')[1]; return (models[q.model] && !q.kept && [q.model]) || STAND_INS[q.model] || (models[k] ? [k] : q.w > 11.5 ? ['balconyLow'] : ['cottage']) }
const same = (a, b) => (a === b ? 1 : 0)

// Three houses the story lives in (the plan marks them `keep`) look as they always have, whatever stands round them.
const KEPT = {
  DOMVS: { k: 'towerLow', flip: false, wall: 0, roof: 3, cloth: 1, word: 0 },
  CAUPONA: { k: 'upright', flip: true, wall: 3, roof: 0, cloth: 2, word: 2 },
  INSVLA: { k: 'balcony', flip: true, wall: 8, roof: 1, cloth: 3, word: 2 },
}
export const homes = []
homes.leftOut = [] // (the lots of the plan where no house stands: each with how many homes come before it)
const byLot = new Map()
export const homeOf = (o) => byLot.get(o)
{
  const lots = [
    ...shops.map((q) => ({ of: q, x: q.x, z: q.z, w: q.w, d: q.d, yaw: q.yaw || 0, sign: q.sign, shop: q })),
    ...objects.filter((o) => o.kind === 'house' && !o.shop).map((o) => ({ of: o, x: o.x, z: o.z, w: o.w, d: o.d, yaw: o.yaw || 0, sign: o.plot?.sign || 'DOMVS', shop: null })),
  ].filter((q) => covered(q.x, q.z))
  // A house of the plan that is left out (city-plan.js) still chooses its look where it would have stood: those after it
  // choose by what is round them, and the ground under the paving is made for what they chose.
  for (const g of PLAN?.plots || []) if (g.gone) {
    const open = opens(g), next = lots.findIndex((q) => !!q.shop === open && q.of.plot?.n > g.n), last = open ? lots.findIndex((q) => !q.shop) : -1
    lots.splice(next >= 0 ? next : last >= 0 ? last : lots.length, 0, { of: { plot: g }, x: g.x, z: g.z, w: g.w, d: g.d, yaw: g.yaw || 0, sign: g.sign, shop: open ? {} : null })
  }
  const about = new Squares(),
    [throws, reach] = PLAN ? [9, 27] : [26, 48] // (six thousand houses stand close: the nearest few are what is seen together)
  for (const q of lots) {
    const { x, z, w, d, yaw } = q,
      plot = q.of.plot
    const wide = w >= 11.5,
      // A lot may bring its own seed, and `low: true` where nothing tall belongs. Without them: its place, and the Forum's surroundings.
      square = q.of.low ?? Math.hypot(plain(x), plain(z) + 10) < 95,
      own = plot ? [plot.n, 0] : q.of.seed === undefined ? [x, z] : [q.of.seed, 0]
    const names = plot ? modelsFor(plot) : wide ? (d < 9.5 ? ['balconyLow', 'towerLow'] : ['balcony', 'balconyLow', 'tower', 'towerLow']) : ['leaning', 'upright', 'cottage']
    about.lists.clear()
    const near = (plot ? about.near(x, z, 1) : homes).filter((o) => Math.abs(o.x - x) < reach && Math.abs(o.z - z) < reach).map((o) => ({ o, near: 1 / (0.4 + Math.hypot(o.x - x, o.z - z) / 20) }))
    // The best of a few throws of the lot's own dice: least like the houses round it.
    let best = null
    for (let i = 0; i < throws; i++) {
      const r = (n) => roll(...own, i * 7 + n)
      const k = names[Math.floor(r(1) * names.length)],
        t = { k, flip: r(2) < 0.5, wall: Math.floor(r(3) * WALLS.length), roof: Math.floor(r(4) * ROOFS.length), cloth: Math.floor(r(5) * CLOTH.length), word: Math.floor(r(6) * 3) }
      let cost = MODELS[k].tall ? (square ? 9 : 0.45) : 0
      for (const { o, near: n } of near) cost += n * (2.2 * same(o.k, k) + 1.2 * same(o.k, k) * same(o.flip, t.flip) + 0.9 * same(MODELS[o.k].like, MODELS[k].like) + 1.6 * same(o.wall, t.wall) + 0.3 * same(o.roof, t.roof) + 0.6 * same(o.cloth, t.cloth) + (o.sign === q.sign ? 1.5 * same(o.word, t.word) : 0))
      if (!best || cost < best.cost) best = { ...t, cost }
    }
    if (plot?.kept && KEPT[plot.sign]) Object.assign(best, KEPT[plot.sign])
    if (plot?.gone) {
      const { own, lot } = MODELS[best.k], sz = own ? 1 : Math.min(1.18, d / lot[1])
      if (own) best.flip = turned(plot)
      about.add({ ...q, ...best })
      homes.leftOut.push({ ...q, before: homes.length, front: (own ? 0 : d / 2 - (lot[1] / 2) * sz) + plan[best.k].front * sz })
      continue
    }
    const m = MODELS[best.k]
    if (m.own) {
      best.flip = turned(plot)
      const s = best.flip ? -1 : 1, shown = plan[best.k], turn = (u, v) => toWorld(q, u * s, v)
      const up = plot.up || 0 // (it stands on a base of steps: city-plan.js)
      const solid = ([u, v, a, b, from, to]) => { const [bx, bz] = turn(u, v); return { x: bx, z: bz, w: a, d: b, h: to + up, yaw, ...(from > 0 && { up: from + up }) } }
      const home = {
        ...q, ...best, door: [m.door[0] * s, m.door[1]], trade: (plot.sign && TRADES[plot.sign] || TRADES.DOMVS).piece, front: shown.front, sx: 1, sz: 1, over: 0, own: null,
        parts: [{ k: best.k, x, z, yaw, sx: s, sy: 1, sz: 1, ...(up && { y: up }) }, ...(plot.with || []).map(([k, y, over]) => ({ k, x, z, y: up + y, yaw, sx: over === undefined ? s : over ? -1 : 1, sy: 1, sz: 1 }))], up,
        tint: [WALLS[best.wall], ROOFS[best.roof], CLOTH[best.cloth]],
        boxes: m.solid.map(solid), above: roofOf(m, shown.box[4]).map(solid),
        text: null, board: shown.seller ? 'high' : 'low', seller: shown.seller && [shown.seller[0] * s, shown.seller[1]], height: shown.box[4] + up,
        signs: (shown.signs || []).map((g) => ({ ...g, y: g.y + up, at: turn(g.x, g.z), yaw })),
      }
      // A shop whose model has no words of its own gets a painted board over the way in: what is sold there.
      if (WITH.words && q.shop && (q.shop.item || q.shop.name === 'Tavern') && !home.signs.length) {
        const [ink, ground] = BOARD[best.word]
        home.signs.push({ text: TRADES[q.sign].words[best.word].replace(/ · /g, '·'), y: 3, w: 2.7, h: 0.38, ink, ground, at: toWorld(q, q.shop.bay || 0, shown.front + 0.06), yaw })
      }
      homes.push(home)
      about.add(home)
      byLot.set(q.of, home)
      continue
    }
    const
      shut = plot && !q.shop, // nobody is let in: a front door stands where the counter would be
      trade = shut ? TRADES.DOMVS : TRADES[q.sign],
      joined = (plot?.left || plot?.right) && m.sides[1] > 0,
      sx = joined ? w / (m.sides[1] - m.sides[0]) : q.shop || plot ? w / m.lot[0] : 1.33, // (the pair at the Velabrum gap: their roofs all but touch, as the jump needs)
      sz = Math.min(1.18, d / m.lot[1]),
      sy = 1
    const v0 = d / 2 - (m.lot[1] / 2) * sz, // the lot's front edge and the model's are one
      front = v0 + plan[best.k].front * sz,
      s = best.flip ? -1 : 1
    // In a row the walls themselves meet the neighbour's, so the house is widened to its lot and set in the middle of it.
    const over = joined ? -((m.sides[0] + m.sides[1]) / 2) * sx * s : 0
    const place = (k, v) => {
      const [px, pz] = toWorld(q, over, v)
      return { k, x: px, z: pz, yaw, sx: sx * s, sy, sz }
    }
    const tint = [WALLS[best.wall], ROOFS[best.roof], CLOTH[best.cloth]]
    const parts = [place(best.k, v0), place(trade.piece, front)]
    if (!trade.door) parts.push(place(m.awning, front))
    const boxes = m.solid.map(([u, v, a, b, h]) => {
      const [bx, bz] = toWorld(q, over + u * sx * s, v0 + v * sz)
      return { x: bx, z: bz, w: a * sx, d: b * sz, h, yaw }
    })
    const door = [over + m.door[0] * sx * s, v0 + m.door[1] * sz] // the door to the stairs, in the lot's own frame
    const home = { ...q, ...best, door, trade: trade.piece, parts, tint, boxes, front, sx, sz, text: shut && q.sign !== 'DOMVS' ? null : trade.words[best.word], over, board: trade.door ? 'low' : 'high', height: Math.max(...boxes.map((b) => b.h)) }
    homes.push(home)
    if (plot) about.add(home)
    byLot.set(q.of, home)
  }
}
// ---- What hangs on blank side walls of the bigger city: drawn as part of its house, so it fades and goes with it.
const HIGH = { flankvine: 5.6, flanknotice: 4.7, flankwindows: 6, flankstore: 4.2 } // the wall each needs
// Its painted words go with it. They read the right way round on either side.
function hang(h, part) {
  if (h.up) part.y = h.up
  h.parts.push(part)
  for (const g of plan[part.k].signs || []) (h.signs ??= []).push({ ...g, y: g.y + (h.up || 0), at: toWorld({ ...part }, g.x * part.sx, g.z), yaw: part.yaw + (g.yaw || 0) * part.sx })
}
for (const f of PLAN?.hung || []) {
  const h = homes[f.of]?.of.plot?.n === f.of ? homes[f.of] : homes.find((q) => q.of.plot?.n === f.of), m = h && MODELS[h.k]
  if (!m) continue
  if (m.own) {
    const [x, z] = toWorld(h, f.side * (m.lot[0] / 2 + 0.01), f.v)
    hang(h, { k: f.piece, x, z, yaw: h.yaw, sx: f.side, sy: 1, sz: 1 })
    continue
  }
  const i = (h.flip ? -f.side : f.side) < 0 ? 0 : 1, eaves = m.eaves[i]
  if (!eaves) continue // (a house that leans has no straight wall there)
  const piece = HIGH[f.piece] <= eaves + 0.05 ? f.piece : 'flanknotice',
    [x, z] = toWorld(h, h.over + m.sides[i] * h.sx * (h.flip ? -1 : 1) + 0.01 * f.side, f.v)
  hang(h, { k: piece, x, z, yaw: h.yaw, sx: f.side, sy: 1, sz: 1 })
}
// ---- The small shrines: { id, x, z, yaw, w, d, height, parts, tint, boxes }, as the houses are.
const kitOf = (k) => (/^(forica|tomb)-/.test(k) ? k : 'aedes-' + k) // (the public latrines and the tombs are among them)
export const shrineHouses = (PLAN?.shrines || []).map((q) => {
  const tint = q.put[0][5] || [0xffffff, 0xffffff, 0xffffff]
  return {
    ...q, k: 'shrine', tint, height: Math.max(...q.boxes.map((b) => b[5])) + 0.6,
    parts: q.put.map(([k, x, y, z, yaw]) => ({ k: kitOf(k), x, y, z, yaw, sx: 1, sy: 1, sz: 1 })),
    signs: q.put.flatMap(([k, x, , z, yaw]) => (plan[kitOf(k)].signs || []).map((g) => ({ ...g, at: toWorld({ x, z, yaw }, g.x, g.z), yaw }))),
    boxes: q.boxes.map(([u, v, w, d, from, to]) => { const [x, z] = toWorld(q, u, v); return { x, z, w, d, h: to, yaw: q.yaw, ...(from > 0 && { up: from }) } }),
  }
})
// ---- Bridges: an arch, or washing, over the way between two houses that stand side by side. Nobody has to go round.
export const bridges = []
{
  const taken = new Set()
  const side = (h, dir) => { // the wall on that side (dir -1 or 1 in the lot's own frame): how far out, how high
    const m = MODELS[h.k],
      i = (h.flip ? -dir : dir) < 0 ? 0 : 1
    return { u: Math.abs(m.sides[i]) * h.sx * dir, high: m.eaves[i] }
  }
  const about = PLAN && new Squares(homes.filter((h) => h.shop))
  for (const a of homes)
    for (const b of about ? about.near(a.x, a.z, 32) : homes) {
      if (a === b || !a.shop || !b.shop || MODELS[a.k].own || MODELS[b.k].own || Math.abs(a.x - b.x) > 30 || Math.abs(a.z - b.z) > 30) continue
      const [u, v] = toLocal(a, b.x, b.z),
        turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw))
      if (u < 0 || Math.abs(turn) > 0.14 || Math.abs(v) > 4.4 || u - (a.w + b.w) / 2 > 9.2) continue
      const p = side(a, 1), q = side(b, -1)
      if (Math.min(p.high, q.high) < 7.4 || taken.has(a.x + ',' + a.z + 'r') || taken.has(b.x + ',' + b.z + 'l')) continue
      const mid = v / 2, // halfway between the two fronts, a little back from them
        A = toWorld(a, p.u - 0.1, mid - 0.6),
        B = toWorld(b, q.u + 0.1, -mid - 0.6),
        long = Math.hypot(B[0] - A[0], B[1] - A[1])
      if (long < 2.2 || long > 11.5) continue
      taken.add(a.x + ',' + a.z + 'r').add(b.x + ',' + b.z + 'l')
      const x = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2, yaw = Math.atan2(-(B[1] - A[1]), B[0] - A[0]),
        k = long < 7.6 ? 'arch' : 'line'
      bridges.push({ x, z, yaw, long, k, tint: [WALLS[(a.wall + 2) % WALLS.length], ROOFS[a.roof], CLOTH[b.cloth]], parts: [{ k, x, z, yaw, sx: long / 4, sy: 1, sz: 1 }], boxes: k === 'arch' ? [{ x, z, w: long, d: 1.6, yaw, up: 4.4, h: 7.7, thin: true }] : [], height: 7.7 })
    }
}
// ---- Single things of the street put somewhere by the plan: a cart, an altar, sacks, a greengrocer's stall.
export const props = (PLAN?.loose || []).filter(([kit, k]) => plan[kit + '-' + k]).map(([kit, k, x, z, yaw, sx, sy, , y = 0], i) => {
  const { box, walls } = plan[kit + '-' + k], w = (box[3] - box[0]) * Math.abs(sx), d = (box[5] - box[2]) * Math.abs(sx)
  return { x, z, yaw, w, d, k: 'prop', height: box[4] * sy + y, tint: [WALLS[i % WALLS.length], ROOFS[0], CLOTH[i % CLOTH.length]], parts: [{ k: kit + '-' + k, x, z, ...(y && { y }), yaw, sx, sy, sz: Math.abs(sx) }],
    // (a gate or an arch one walks through says itself where it is solid)
    boxes: walls ? walls.map(([u, v, a, b, from, to]) => { const [px, pz] = toWorld({ x, z, yaw }, u * sx, v * Math.abs(sx)); return { x: px, z: pz, w: a * Math.abs(sx), d: b * Math.abs(sx), h: to * sy + y, yaw, ...(from > 0 && { up: from * sy + y }) } }) : box[4] * sy > 1.3 ? [{ x, z, w, d, h: box[4] * sy + y, yaw }] : [] }
})
// ---- Washing from wall to wall over the lanes of the bigger city. y: how far the highest ground under it is above the ground at its middle.
export const washing = []
for (const [k, x, z, yaw] of PLAN?.washing || []) {
  if (bridges.some((b) => Math.hypot(b.x - x, b.z - z) < 7)) continue
  const long = { line5: 5, line65: 6.5, line8: 8 }[k], at = elevation(x, z)
  const y = Math.max(...[-0.45, -0.2, 0, 0.2, 0.45].map((t) => elevation(x + Math.cos(yaw) * long * t, z - Math.sin(yaw) * long * t))) - at
  washing.push({ x, z, yaw, long, k, tint: [0xffffff, 0xffffff, CLOTH[washing.length % CLOTH.length]], parts: [{ k, x, y, z, yaw, sx: 1, sy: 1, sz: 1 }], boxes: [], height: 5.5 + y })
}
