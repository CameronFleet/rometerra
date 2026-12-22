// The Forum of Caesar: its measures (the model reads them from here too), the shared walls and their doors, where you can walk, what is solid, viewpoints and quest spots.
// Real measures in metres, read off the published plan, times SCALE; the temple times TEMPLE, so that people can still pass between its columns (the middle gap is widened a little more). Steps, doors and lamps stay the size of people.
// Axes: +z south-east (the way the temple looks, the Argiletum), -z north-west, +x north-east (Augustus, Trajan), -x south-west (the street at the foot of the Capitol).
// The shops stand on one side only, so the forum's own axis lies at x = D.ax, not in the middle of the lot.
export const SCALE = 0.617, TEMPLE = 0.763
const { abs, hypot, max, min, floor, sqrt, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 46.25, d: 83.75, X: 23.125, Z: 41.875, ax: 2.9,
  step: 0.17, tread: 0.34, floor: 0.51,
  // the walks, measured outwards from the axis: foot of the steps, edge, front columns, inner columns, face of the rear wall; and the same along z for the south-east walk
  foot: 11.82, edge: 12.5, col: 13.1, inner: 16.4, rear: 19.68, footZ: 32.97, edgeZ: 33.65, colZ: 34.25, innerZ: 37.55, rearZ: 40.85, head: -24.0,
  bay: 2.4, bays: 24, across: 11, shared: 14,
  // two storeys of columns: 6.50 and 4.73 m, about 14 m together and 17 with the roof (Maisto and Pinna Caboni), times TEMPLE like all heights here
  order: 4.96, thick: 0.56, beam: 1.0, ceiling: 5.97, order2: 3.61, thick2: 0.42, beam2: 0.9, eave: 11.14, top: 12.72, endWall: 13.2, backWall: 10.8,
  // shops: rear wall 0.8 thick, rooms, outer wall; three rows of openings under a round arch
  shop: { back: -17.58, room: -22.2, out: -23.0, half: 1.55, room2: 1.95, door: 2.6, lintel: 0.35, window: 0.62, second: 0.28, round: 0.8, wall: 12.4, ceiling: 3.3 }, way: 6, rooms: { office: 3, gems: 5, garlands: 7 }, stairs: 9,
  latrine: { x: -17.2, z: -6.55, r: 5.75, inner: 3.1, floor: 7.7 },
  // the pillared hall of the bankers, five steps up at the head of the south-west walk
  hall: { floor: 1.36, wall: -10.35, out: -9.65, back: -40.88, pillars: [-26.6, -30.2, -33.8, -37.4], size: 0.84, spring: 3.1, eave: 7.86, top: 9.8, high: 2.75, door: -35.6, doorHalf: 1.2 },
  // temple, measured from the axis
  pod: 3.74, terrace: 2.21, wide: 9.5, front: -15.7, stairIn: 7.2, cheek: 0.3, stairFoot: -26.9, landing: [-24.86, -23.86], up: -21.48, closed: -29.2, steps: 9, run: 0.3, stepFrom: -20.55, stepHalf: 5.9,
  gap: 1.85, middle: 2.95, row: -21.3, height: 9.8, columnThick: 0.96, beams: 2.1, side: 7.2, slope: 0.36,
  cella: 5.1, cellaIn: 4.1, cellaFront: -26.8, cellaDoor: -27.8, cellaBack: -38.2, wallBack: -39.0, blockBack: -40.86, door: 1.4, spring: 4.2, apse: 2.1, apseBack: -40.2, innerX: 3.68, insideFrom: -28.2,
  fountain: { us: [-7.9, 0, 7.9], z: -14.6, w: 2.5, d: 2.2, high: 0.3, bench: 0.85 }, chair: [0, -17.0],
  horse: { z: 5.2, w: 2.3, d: 3.9, h: 1.5 }, tiberius: { x: 17.6, z: -36.2, w: 4.2, d: 3.4, h: 2.1 },
  gates: [-15.13, -11.85, 17.65, 20.93], gate: { half: 1.2, high: 3.7 }, toAugustus: { z: 35, half: 1.9, high: 4.8 }, toTrajan: { z: -31, half: 1.6, high: 4.4 },
}
export const frontZ = (i) => D.colZ - D.bay * i // 0 is the corner
export const frontX = (i) => D.ax - D.col + (2 * D.col * i) / D.across
export const shopZ = (j) => D.colZ - D.bay * (2 * j + 1) // middle of shop j; its piers stand behind the inner columns
// The front row: the true spacing is even. Here the middle gap is wider and the others a little closer, so that the game's walking grid of whole metres gets through.
const frontOf = (i) => { const k = abs(i - 3.5) - 0.5, g = (3.5 * D.gap - D.middle / 2) / 3; return (i < 3.5 ? -1 : 1) * (D.middle / 2 + k * g) }
export const templeCols = [...range(8).map((i) => [frontOf(i), D.row, 1]), ...[-1, 1].flatMap((e) => range(7).map((i) => [e * 3.5 * D.gap, D.row - (i + 1) * D.gap, 0]))] // from the axis
export const frontCols = [...[-1, 1].flatMap((e) => range(D.bays + 1).map((i) => [D.ax + e * D.col, frontZ(i)])), ...range(D.across - 1).map((i) => [frontX(i + 1), D.colZ])]
export const innerCols = [...[-1, 1].flatMap((e) => [D.innerZ, ...range(13).map((j) => D.colZ - 4.8 * j)].map((z) => [D.ax + e * D.inner, z])), ...[0, 2, 4, 7, 9, 11].map((i) => [frontX(i), D.innerZ])]
export const wallCols = range(13).map((j) => D.colZ - 4.8 * j).filter((z) => abs(z - D.toAugustus.z) > 3)
// The treasures between the columns of the temple room, from the door inwards, and what stands about: [x from the axis, z, width, depth, height]
export const bayZ = (k) => D.insideFrom - D.gap * (k + 0.5)
export const things = {
  tribunal: [0, 40.0, 5.6, 1.7, 1.2], benchA: [-4.6, 39.4, 0.55, 2.2, 0.5], benchB: [4.6, 39.4, 0.55, 2.2, 0.5], armour: [-8.7, 2.6, 1.5, 1.5, 4.2],
  pearls: [-2.0, -36.5, 0.85, 0.85, 2.6], altar: [2.0, -36.5, 0.85, 0.85, 1.4],
}
// what stands along the north-east wall between the half columns: every third bay a bronze statue, benches in the others: [z, half width, how far it reaches from the wall, height]
export const along = range(12).filter((j) => abs(shopZ(j) - D.toAugustus.z) >= 3.4).map((j) => (j % 3 === 1 ? [shopZ(j), 0.47, 0.82, 3.7, j] : [shopZ(j), 1.1, 0.54, 0.52, j]))
export const porchLamp = [2.6, D.cellaFront + 0.75]
export const inShop = { // solid things in the rooms you can enter: [x, z, width, depth, height]
  gems: [[-19.4, shopZ(5) - 1.55, 2.6, 0.75, 1.05], [-21.75, shopZ(5), 0.8, 3.6, 2.4]],
  garlands: [[-19.5, shopZ(7) + 1.5, 2.4, 0.8, 1.0], [-21.7, shopZ(7) - 0.2, 0.85, 3.2, 2.2], [-18.3, shopZ(7) - 1.35, 0.6, 0.6, 0.6], [-21.0, shopZ(7) + 1.5, 0.6, 0.6, 0.6]],
  office: [[-20.6, shopZ(3) + 0.3, 0.8, 1.9, 0.9], [-21.85, shopZ(3), 0.6, 3.7, 2.4]],
}
export const hallThings = [[-15.7, -29.9, 1.5, 0.8, 0.95], [-11.35, -32.0, 0.8, 1.9, 0.95], [-15.0, -39.9, 2.4, 1.1, 1.0], [-11.3, -38.7, 0.7, 2.4, 2.3]]
// The walls shared with the neighbours. `augustus` is drawn by that model (its piece wall-caesar) and listed so that floor, columns and door agree with it. `trajan` is drawn here:
// x, z the middle of the piece, yaw turns its own +z side (towards Trajan); doors [along, half width, height], thresholds on the ground.
export const walls = {
  augustus: { piece: 'wall-caesar', of: 'augustus', x: D.X, z: 18.125, yaw: -pi / 2, long: 47.5, door: D.toAugustus.z, half: D.toAugustus.half, high: D.toAugustus.high },
  trajan: { piece: 'wall-trajan', x: D.X, z: -23.75, yaw: pi / 2, long: 36.25, doors: [[-23.75 - D.toTrajan.z, D.toTrajan.half, D.toTrajan.high]], door: D.toTrajan.z },
}
const within = ([x, z, w, d], a, c, more = 0.3) => abs(a - x) < w / 2 + more && abs(c - z) < d / 2 + more
const foot = D.thick * 0.68, tfoot = D.columnThick * 0.68
const stair = (z) => (z > D.up - 0.001 ? D.terrace : z > D.landing[1] ? D.step * min(13, 7 + floor((z - D.landing[1]) / D.tread)) : z > D.landing[0] ? D.step * 6 : z > D.stairFoot ? D.step * min(6, 1 + floor((z - D.stairFoot) / D.tread)) : 0)
export { stair as stairHeight }
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export function height(x, z) {
  const u = x - D.ax, au = abs(u), F = D.floor, S = D.shop, H = D.hall
  // ---- outside, and the ways through the edges
  if (z > D.rearZ - 0.35) {
    if (z > 42.45) return z < 56 && abs(x) < 38 ? 0 : null
    if (!D.gates.some((c) => abs(x - c) < D.gate.half - 0.3)) return null
    return z > 41.6 ? 0 : z > 41.26 ? 0.17 : z > 40.92 ? 0.34 : F
  }
  if (z < -41.5) return null
  if (x > 22.25) { const a = abs(z - D.toAugustus.z) < D.toAugustus.half - 0.3, t = abs(z - D.toTrajan.z) < D.toTrajan.half - 0.3; return x < 24 ? (a || t ? 0 : null) : x < 30 && (abs(z - D.toAugustus.z) < 5 || abs(z - D.toTrajan.z) < 5) ? 0 : null }
  if (x < S.out - 0.35) return x > -36 ? 0 : null
  if (x < -16.43) { // shops, the way through, the bankers' side door
    if (abs(z - shopZ(D.way)) < S.half - 0.32) return x > -21.7 ? F : x > -22.04 ? 0.34 : x > -22.38 ? 0.17 : 0
    if (abs(z - H.door) < H.doorHalf - 0.3) return x > -17.3 ? H.floor : max(0, H.floor - D.step * (floor((-17.3 - x) / D.tread) + 1))
    for (const [k, j] of Object.entries(D.rooms)) { const t = abs(z - shopZ(j)); if (t < (x > S.back - 0.32 ? S.half - 0.32 : S.room2 - 0.32) && x > S.room + 0.32) return inShop[k].some((q) => within(q, x, z)) ? null : F }
    return null
  }
  // ---- the bankers' hall
  if (z < D.head && x < H.out + 0.35) {
    if (x > H.wall - 0.35 || z < H.back + 0.35) return null
    if (z > -24.3) return F
    if (z > -25.66) return F + D.step * (floor((-24.3 - z) / D.tread) + 1)
    if (H.pillars.some((c) => abs(z - c) < H.size / 2 + 0.3 && abs(x - (D.ax - D.inner)) < H.size / 2 + 0.3)) return null
    if (H.pillars.some((c) => abs(z - c) < H.size / 2 + 0.3) && (x < -16.1 || x > -11.05)) return null
    return hallThings.some((q) => within(q, x, z)) ? null : H.floor
  }
  // ---- the temple
  const f = D.fountain
  if (f.us.some((c) => abs(u - c) < f.w / 2 + 0.25) && z < f.z + f.d / 2 + 0.25 && z > D.front - 0.1) return null
  // a closed strip along every drop, at least 1.4 m wide, so that nobody on a grid of whole metres steps off
  if (au < (z > -25.4 ? D.wide + 1 : D.wide + 0.33) && z < D.front + 0.92) return temple(u, au, z)
  // ---- the court, the walks
  if (z < D.head) { // the way past the temple; on the north-east a small yard
    if (u < 0) return z > D.closed + 0.35 ? 0 : null
    if (z < -40.52) return null
    const t = D.tiberius
    if (within([t.x, t.z, t.w, t.d], x, z)) return null
    return u > D.foot - 0.05 && z > D.head - 2 * D.tread ? F - D.step * (floor((D.head - z) / D.tread) + 1) : 0
  }
  const d = max(au - D.foot, z - D.footZ)
  if (d < 0) { const h = D.horse; return within([0, h.z, h.w, h.d], u, z) || within(things.armour, u, z) ? null : 0 }
  if (d < 2 * D.tread) return D.step * (floor(d / D.tread) + 1)
  if (u > 0 && abs(z - D.toAugustus.z) < D.toAugustus.half + 0.1 && x > 21.4) return abs(z - D.toAugustus.z) > D.toAugustus.half - 0.3 ? null : x < 21.6 ? F : x < 21.94 ? 0.34 : x < 22.28 ? 0.17 : 0
  if (au > D.rear - 0.33) return null
  if (frontCols.some(([a, c]) => abs(x - a) < foot + 0.24 && abs(z - c) < foot + 0.24)) return null
  if (innerCols.some(([a, c]) => abs(x - a) < 0.34 + 0.24 && abs(z - c) < 0.34 + 0.24)) return null
  if (u > 0 && x > 21.95 && wallCols.some((c) => abs(z - c) < 0.62)) return null
  if (u > 0 && along.some(([c, w, out]) => abs(z - c) < w + 0.2 && x > 22.58 - out - 0.25)) return null
  if (['tribunal', 'benchA', 'benchB'].some((k) => within(things[k], u, z))) return null
  return F
}
function temple(u, au, z) {
  const P = D.pod, T = D.terrace
  if (z > D.front - 0.55) return null
  if (z < D.closed + 0.35 && au > D.side) return null
  if (au > D.wide - D.cheek - 0.12) return z < D.stairFoot - 0.3 ? 0 : null
  const last = D.stepFrom + D.run * (D.steps - 1) // the lowest of the front steps
  if (z > last + 0.33) return within([D.chair[0], D.chair[1], 0.9, 0.8], u, z) ? null : T
  if (au > D.stairIn + 0.14) return stair(z)
  if (z > D.stepFrom) return au < D.stepHalf - 0.3 ? min(P, T + D.step * (z > last ? 0 : floor((last - z) / D.run) + 1)) : null
  if (au > D.stairIn + 0.14 - 1.41) return null
  if (templeCols.some(([a, c]) => abs(u - a) < tfoot + 0.02 && abs(z - c) < tfoot + 0.02)) return null
  if (abs(au - porchLamp[0]) < 0.45 && abs(z - porchLamp[1]) < 0.45) return null
  if (z > D.cellaFront + 0.35) return P
  if (z > D.cellaDoor - 1.55) return au < D.door - 0.36 ? P : null // through the door and between its open leaves
  if (z < -37.35 || au > 2.75) return null
  return ['pearls', 'altar'].some((k) => within(things[k], u, z)) ? null : P
}
// Solid parts: [u, v, width, depth, from, to, turn].
const boxes = { temple: [], court: [], side: [], halls: [], cella: [], 'wall-trajan': [] }
{
  const { temple: T, court: C, side: W, halls: H, cella: I } = boxes, S = D.shop, B = D.hall, a = D.ax, F = D.floor
  for (const [x, z] of templeCols) T.push([a + x, z, 2 * tfoot, 2 * tfoot, D.pod, D.pod + D.height])
  T.push([a, (D.stepFrom + D.blockBack) / 2, 2 * D.side, D.stepFrom - D.blockBack, 0, D.pod - 0.05], [a, (D.front + D.up) / 2, 2 * D.wide, D.front - D.up, 0, D.terrace - 0.05], [a + D.chair[0], D.chair[1], 0.9, 0.8, D.terrace, D.terrace + 0.9])
  for (const e of [-1, 1]) {
    T.push([a + e * (D.wide - D.cheek / 2), (D.up + D.stairFoot) / 2, D.cheek, D.up - D.stairFoot, 0, D.terrace], [a + e * (D.side + D.wide) / 2, (D.closed + D.blockBack) / 2, D.wide - D.side, D.closed - D.blockBack, 0, D.pod])
    T.push([a + e * (D.stepHalf + D.side) / 2, (D.stepFrom - 18.15) / 2, D.side - D.stepHalf, -18.15 - D.stepFrom, 0, D.pod])
    T.push([a + e * porchLamp[0], porchLamp[1], 0.5, 0.5, D.pod, D.pod + 2.8])
    T.push([a + e * (D.cella + D.cellaIn) / 2, (D.cellaFront + D.wallBack) / 2, 1, D.cellaFront - D.wallBack, D.pod, 14.4], [a + e * (D.door + D.cella) / 2, (D.cellaFront + D.cellaDoor) / 2, D.cella - D.door, 1, D.pod, 14.4])
    I.push([a + e * 3.6, (D.insideFrom - 37.7) / 2, 1.0, 9.5, D.pod, D.pod + 4.6])
  }
  for (const c of D.fountain.us) T.push([a + c, D.fountain.z, D.fountain.w, D.fountain.d, 0, c ? 1.9 : 0.4]); for (const e of [-1, 1]) T.push([a + e * 3.95, D.front + D.fountain.bench / 2, 5.4, D.fountain.bench, 0, 0.5])
  T.push([a, (D.cellaBack + D.blockBack) / 2, 2 * D.cella, D.cellaBack - D.blockBack, D.pod, 14])
  I.push([a, -38.95, 2.6, 2.3, D.pod, D.pod + 5]); for (const k of ['pearls', 'altar']) { const [x, z, w, d, h] = things[k]; I.push([a + x, z, w, d, D.pod, D.pod + h]) }
  for (const [x, z] of frontCols) C.push([x, z, 2 * foot, 2 * foot, F, F + D.order])
  C.push([a, D.horse.z, D.horse.w, D.horse.d, 0, 5.4], [a + things.armour[0], things.armour[1], 1.5, 1.5, 0, 4.2], [D.tiberius.x, D.tiberius.z, D.tiberius.w, D.tiberius.d, 0, 7])
  let x = -17.2; for (const g of [...D.gates, 23.8]) { C.push([(x + g - D.gate.half) / 2, 41.375, g - D.gate.half - x, 1, 0, D.endWall]); x = g + D.gate.half }
  C.push([6.5, -41.375, 32.3, 1, 0, D.backWall])
  // the shops: piers, party walls, outer wall
  const front = (z0, z1, y0 = 0) => H.push([-17.18, (z0 + z1) / 2, 0.8, z1 - z0, y0, 7.6]), open = [D.way, ...Object.values(D.rooms)]
  let z = -24.0; for (const j of range(12).reverse()) { const c = shopZ(j); if (!open.includes(j)) continue; front(z, c - S.half); front(c - S.half, c + S.half, F + S.door); z = c + S.half } front(z, 40.85)
  const out = [[-41.875, B.door - B.doorHalf], [B.door + B.doorHalf, shopZ(D.way) - S.half], [shopZ(D.way) + S.half, 41.875]]; for (const [p, q] of out) W.push([-22.6, (p + q) / 2, 0.8, q - p, 0, S.wall]); W.push([-20, -6.55, 6, 12, 7.4, 11.6])
  const solid = [[shopZ(D.way) + S.half, shopZ(D.rooms.gems) - S.room2], [shopZ(D.rooms.gems) + S.room2, shopZ(4) - S.half], [shopZ(D.rooms.garlands) + S.room2, shopZ(D.way) - S.half], [B.door + B.doorHalf, shopZ(D.rooms.garlands) - S.room2], [-41.8, B.door - B.doorHalf], [shopZ(4) - S.half, shopZ(D.rooms.office) - S.room2], [shopZ(D.rooms.office) + S.room2, 41.8]]
  for (const [p, q] of solid) H.push([-19.9, (p + q) / 2, 4.7, q - p, 0, 7])
  for (const l of [...Object.values(inShop).flat()]) H.push([l[0], l[1], l[2], l[3], F, F + l[4]])
  for (const l of hallThings) H.push([l[0], l[1], l[2], l[3], B.floor, B.floor + l[4]])
  for (const c of B.pillars) for (const p of [D.ax - D.inner, -16.55, -10.6]) H.push([p, c, p === D.ax - D.inner ? B.size : 0.6, B.size, 0, 7])
  W.push([(B.wall + B.out) / 2, (D.head + B.back) / 2, B.out - B.wall, D.head - B.back, 0, 8]); H.push([-17.18, (-24 + B.door + B.doorHalf) / 2, 0.8, -24 - B.door - B.doorHalf, 0, 8], [-17.18, (B.back + B.door - B.doorHalf) / 2, 0.8, B.door - B.doorHalf - B.back, 0, 8]); W.push([(-9.65 + D.ax - D.wide) / 2, D.closed, D.ax - D.wide + 9.65, 0.3, 0, 3.4])
  for (const [p, c] of innerCols) H.push([p, c, 0.68, 0.68, F, 7.6])
  for (const c of wallCols) H.push([22.4, c, 0.4, 0.74, F, 7.6])
  for (const [c, w, o, h] of along) H.push([22.58 - o / 2, c, o, 2 * w, F, F + h])
  for (const k of ['tribunal', 'benchA', 'benchB']) { const [p, c, w, d, h] = things[k]; H.push([a + p, c, w, d, F, F + h]) }
  const w = walls.trajan; let u = -w.long / 2; for (const [c, h] of [...w.doors, [w.long / 2, 0]]) { boxes['wall-trajan'].push([(u + c - h) / 2, 0, c - h - u, 1, 0, D.shared]); u = c + h }
}
const t = walls.trajan, g = walls.augustus
const outside = [{ piece: 'temple' }, { piece: 'court' }, { piece: 'side' }, { piece: 'wall-trajan', x: t.x, z: t.z, yaw: t.yaw }]
const borrowed = { of: 'augustus', piece: g.piece, x: g.x, z: g.z, yaw: g.yaw } // the city already has it, from the Forum of Augustus
const all = [...outside, borrowed, { piece: 'halls' }, { piece: 'cella' }]
const F = D.floor, people = [[0.2, 12.4, pi - 0.3], [1.5, 12.9, -2.4], [7.6, 22, 1.2], [8.9, 22.8, -2.1], [-4.4, -8.6, 2.6], [10.2, -6, 0.3], [-3.6, 18.5, 0.6], [5.4, 27.6, pi], [-3.4, 3.6, -1.3], [-12, 20.6, 0.2, F], [-14.6, 9.4, -1.5, F], [-15.4, 13.6, -1.3, F], [-15.3, -2.4, -1.6, F], [18, 14, 0.4, F], [19.2, 14.6, -2.5, F], [17.4, -12, 3, F], [4.6, 36.2, 0.2, F], [0.6, 36.0, 0.1, F], [-7.4, 36.6, 1.4, F], [8.2, -17.2, 0.3, D.terrace], [-1.3, -23.6, 0.4, D.pod], [-12.1, -35.4, 0.5, D.hall.floor], [-12.3, -32.2, 1.5, D.hall.floor], [14.6, -29, 2.7], [13.2, -27.6, -0.4]]
// Two lines from the opening of the Aeneid on the bankers' wall, word by word, as uneven as people write on walls: [word, z from the left, y, width, height]
const scratched = [['arma', 0, 3.2, 0.36, 0.15], ['virumque', 0.62, 3.22, 0.7, 0.13], ['cano', 1.2, 3.17, 0.34, 0.14], ['Troiae', 0.06, 2.97, 0.44, 0.13], ['qui', 0.42, 2.94, 0.2, 0.12], ['primus', 0.8, 2.96, 0.46, 0.12], ['ab', 1.16, 2.92, 0.15, 0.11], ['oris', 1.42, 2.91, 0.28, 0.12]].map(([text, u, y, w, h]) => ({ text, x: -16.745, y, z: -31.4 - u, w, h, yaw: pi / 2, ink: '#96664c' }))
export default {
  r: 56, scale: SCALE,
  // How to set the model in the city: turned by this about the lot's middle.
  place: { yaw: pi / 4, w: D.w, d: D.d },
  walls,
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold; was: where the first inner layout had it.
  ways: [
    { name: 'From the Curia and the Roman Forum, two doors', at: [-13.49, 41.875], wide: 2.4, high: 3.7, sill: 0, facing: 'se', to: null, basis: 'likely', was: [0, 41.9], why: 'the published plan has two doors at each end of this wall, opening into the side walks, and none in the middle; they stand at x -15.1 and -11.9' },
    { name: 'From the Argiletum, two doors', at: [19.29, 41.875], wide: 2.4, high: 3.7, sill: 0, facing: 'se', to: null, basis: 'likely', was: null, why: 'the other pair, at x 17.7 and 20.9' },
    { name: 'From the street, between the shops', at: [-23.0, 3.05], wide: 3.1, high: 3.3, sill: 0, facing: 'sw', to: null, basis: 'likely', was: [-23.1, 4.2], why: 'stairs between the shops led up to a higher street; the ground here is level, so it is a passage' },
    { name: 'From the street, through the bankers’ hall', at: [-23.0, -35.6], wide: 2.4, high: 3.6, sill: 0, facing: 'sw', to: null, basis: 'guessed', was: null, why: 'so that the hall has two ends' },
    { name: 'From the Forum of Augustus', at: [23.125, 35], wide: 3.8, high: 4.8, sill: 0, facing: 'ne', to: 'augustus', basis: 'guessed', was: [23.1, 33.5], why: 'the door in the wall that is already modelled' },
    { name: 'From the Forum of Trajan', at: [23.125, -31], wide: 3.2, high: 4.4, sill: 0, facing: 'ne', to: 'trajan', basis: 'guessed', was: null, why: 'the hall behind the temple ran on towards Trajan’s forum; this is the yard beside the temple' },
  ],
  // The two narrowest main ways, clear width of floor.
  narrow: [{ name: 'middle gap of the temple front', at: [D.ax, D.row], wide: 1.6 }, { name: 'temple door', at: [D.ax, -27.3], wide: 2.08 }],
  views: [{ from: [0.16, 0.42, 1], aim: [1.6, 4, -4], fit: 40, wide: 84 }, { from: [0.72, 0.8, 1], aim: [0, 2, 0], fit: 66, wide: 112 }, { from: [-1, 0.6, 0.5], aim: [-2, 4, -4], fit: 62, wide: 108 }, { from: [0, 1, 0.02], aim: [0, 0, -4], fit: 64, wide: 160 }],
  outside: all, people,
  boxes, doors: { temple: [[D.ax, D.cellaFront]], court: D.gates.map((x) => [x, D.Z]), side: [[-23, shopZ(D.way)], [-23, D.hall.door]], 'wall-trajan': [[t.doors[0][0], 0]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: { court: [{ text: 'FORVM · IVLIVM', x: D.ax, y: 7.35, z: 41.98, w: 13, h: 1.35, ink: '#7a4a1c' }], halls: scratched },
  inside: {
    r: 56, ground: true, put: all, floor: height, people,
    views: [
      { name: 'Coming in from the Roman Forum', at: [-6.4, 32.2], look: [4.2, 7.6, -16], fov: 80 },
      { name: 'Between the shops and the columns', at: [-15.0, 21.0], look: [-15.6, 4.4, -8], fov: 86 },
      { name: 'The horse with a man’s feet', at: [4.9, 0.7], look: [2.8, 2.5, 4.6], fov: 84 },
      { name: 'Where Caesar stayed seated', at: [4.7, -19.3], look: [1.9, 1.7, -8], fov: 90 },
      { name: 'Venus and her treasures', at: [3.1, -29.8], look: [2.9, 7.7, -39], fov: 88 },
      { name: 'The bankers’ hall', at: [-15.0, -26.6], look: [-12.6, 3.6, -39], fov: 88 },
    ],
    entrances: [{ name: 'West doors, Roman Forum', at: [-15.1, 42] }, { name: 'East doors, Argiletum', at: [17.7, 42] }, { name: 'Between the shops', at: [-23.2, 3] }, { name: 'Bankers’ side door', at: [-23.2, -35.6] }, { name: 'Forum of Augustus', at: [23.1, 35] }, { name: 'Forum of Trajan', at: [23.1, -31] }],
    quests: [
      { name: 'The horse’s front feet', at: [2.9, 1.8], why: 'Caesar’s own horse had hooves split like toes, says Suetonius, and only he could ride it. The feet stand at the edge of the base, and someone always wants to touch them.' },
      { name: 'The empty chair', at: [4.3, -17.2], why: 'Here, early in 44 BC, Caesar stayed seated when the whole Senate came to him. They never forgave it. The spot to replay that morning, or to be told who smiled.' },
      { name: 'The foot of the hidden stairs', at: [-5.4, -27.8], why: 'The front of the temple has no steps. Whoever doesn’t know that has to look for the way up, behind the corner: a good place to lose a follower.' },
      { name: 'The gem cabinets and the pearls', at: [1.4, -34.0], why: 'Six cabinets of cut stones and a breastplate of British pearls, all Caesar’s gifts. One gem is missing, or one is false: the gem cutter by the passage would know.' },
      { name: 'Verses on the plaster', at: [-15.4, -32.0], why: 'People scratched lines of Virgil into this wall. A message could hide among them, and nobody looks twice at one more line.' },
      { name: 'The cities of Asia', at: [17.6, -33.7], why: 'The cities Tiberius helped after a great earthquake stand round his statue, each a woman in a crown of walls. A quiet yard behind the noise, with a door to the next forum.' },
    ],
    light: { day: { hemiI: 1.4, lamp: 0.22, fogNear: 110 }, dusk: { lamp: 0.72, fogNear: 110 } },
  },
}
