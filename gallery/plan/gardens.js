// How a garden is laid out: a small table in, a list of pieces, plants, solid parts and heights out. Pure. Metres; people are 2.2 tall.
// The garden's own frame, as every lot's: x to the right, +z to the front (the street), y = 0 the lot's floor. The table (one file each, gallery/plan/garden-<id>.js):
//   { id, name, size: [w, d], note, floors, stairs, rows, ways, people }
// floors: [[x0, x1, z0, z1, y], ...]  raised terraces; a later one lies over an earlier. y in steps of 1.3 (one flight). Their walls and the balustrades on top come by themselves.
//   a ground row may end with its layer, 0 to 8: the higher lies on top (left out: in the order of the rows, nine deep)
//   ['footing', x0, z0, x1, z1, depth]                                    masonry under a garden wall where the ground outside falls away, `depth` metres down from 0.5 below the lot
// curve: { x, half, z0, z1, deep, y: 7.8 }  the curved fountain front: a floor 7.8 up from z0 forward, cut back in a bow. It is 2 * half wide about x, its ends at z1, its middle `deep` further back. Its walls come by themselves.
// stairs: [[x, z, yaw, wide = 4], ...]  x, z: the middle of the top step, ON a terrace's edge; yaw 0 comes down towards +z, pi/2 towards +x. Leave 3.2 m of clear ground before it for each 1.3 m of height.
// rows:
//   ['gravel' | 'lawn' | 'flags' | 'earth', x0, x1, z0, z1]              ground. Later rows lie on earlier ones. The lot is lawn already.
//   ['pool', x0, x1, z0, z1]                                             a pool, rim and all, 2.5 wide or more (4 is best), at least 5 long
//   ['wall' | 'low' | 'boxhedge' | 'rail' | 'stoa' | 'hedge', x0, z0, x1, z1]   a line. Its front is on your right hand as you go from the first point to the second (stoa: the open side)
//   ['pergola', x0, z0, x1, z1]                                          a line, walked under lengthwise
//   ['gate' | 'pavilion' | 'statue' | 'lady' | 'hero' | 'urn' | 'bench' | 'seat' | 'table' | 'basin' | 'tower' | ..., x, z, yaw = 0, scale = 1]
//   ['plant', k, x, z, { s, yaw }]                                       one plant of the greenery kit (or any other piece of it: well, hives, priapus, cistern)
//   ['row', k, x0, z0, x1, z1, step, { s, yaw }]                         a row of them; k may be a list, taken in turn
//   ['grove', [k, ...], x0, x1, z0, z1, step, { s, share }]              scattered, one to each step x step square; keeps off ways and solid things by itself
//   ['person', 'gardener' | 'waterer' | 'reader' | 'guard', x, z, yaw]             who belongs to the garden and stands still
// ways: [[[x, z], [x, z], ...], ...]  where one walks, first point at a gate: kept free, 2.4 wide. The check (tools/check-garden.mjs) walks them.
const { PI: pi, sin, cos, abs, hypot, round, max, min, floor: down, ceil, atan2 } = Math
export const RISE = 1.3, RUN = 3.2, HALF = 1.2 // a flight's height and length; half a way's width
export const size = { // [length along x, depth] of the pieces; what is stretched and what is repeated
  gravel: [6, 6], lawn: [6, 6], flags: [6, 6], earth: [6, 6], wall: [5, 0.9], longwall: [10, 0.9], footing: [5, 0.6], low: [5, 0.56], boxhedge: [5, 0.8], rail: [5, 0.3], retain: [5, 0.5], retainN: [5, 0.5], stoa: [5, 4.6], hedge: [4, 1.8], pergola: [4.4, 3.2], pool: [5, 4], poolend: [1, 4],
}
// Solid parts: [u, v, width, depth, from, to]
export const boxes = {
  wall: [[0, 0, 5, 0.5, -0.6, 2.5]], low: [[0, 0, 5, 0.56, -0.5, 0.75]], boxhedge: [[0, 0, 5, 0.76, 0, 0.8]], rail: [[0, 0, 5, 0.3, 0, 0.95]], hedge: [[0, 0, 4, 1.5, 0, 2.2]], pergola: [-2, 2].flatMap((x) => [-1.4, 1.4].map((z) => [x, z, 0.3, 0.3, 0, 2.8])),
  stoa: [[0, -2.1, 5, 0.5, 0, 4.9], ...[-1.25, 1.25].map((x) => [x, 1.75, 0.44, 0.44, 0, 3.6])], stoaend: [[0, 0, 0.4, 4.4, 0, 4.4]], pool: [[0, 0, 5, 4, -0.3, 0.7]], poolend: [[0, 0, 1, 4, -0.3, 0.7]], basin: [[0, 0, 4.2, 3, -0.3, 0.8], [0, 0, 3, 4.2, -0.3, 0.8]],
  statue: [[0, 0, 1, 1, 0, 3.2]], lady: [[0, 0, 1, 1, 0, 3.2]], hero: [[0, 0, 1, 1, 0, 3.2]], urn: [[0, 0, 0.8, 0.8, 0, 1.7]], bench: [[0, 0, 2.2, 0.6, 0, 0.9]], seat: [[0, -2.4, 3.6, 1, 0, 1.3], [-2.4, -0.9, 1, 1.9, 0, 1.3], [2.4, -0.9, 1, 1.9, 0, 1.3]], table: [[0, 0, 1.2, 1.2, 0, 0.9]],
  gate: [-2.35, 2.35].map((x) => [x, 0, 1.3, 1.1, -0.6, 3.7]), pavilion: [...[-3.1, -1.35, 1.35, 3.1].flatMap((x) => [-3.1, 3.1].map((z) => [x, z, 0.42, 0.42, 0, 3.8])), [-3.1, 0, 0.42, 0.42, 0, 3.8], [3.1, 0, 0.42, 0.42, 0, 3.8], [-2, -0.6, 1.1, 2, 0, 0.9], [2, -0.6, 1.1, 2, 0, 0.9]],
  tholos: [...Array.from({ length: 8 }, (_, i) => { const a = pi / 8 + (i * pi) / 4; return [sin(a) * 2.75, cos(a) * 2.75, 0.5, 0.5, 0, 4.2] }), [0, 0, 0.9, 0.9, 0, 3]],
  bay: [[0, -1.2, 4.4, 2.4, 0, 8.7], [0, 2.4, 4.4, 1.2, 0, 0.75], [0, 1, 4.4, 2, 0, 0.75]], bayFigure: [[0, -1.2, 4.4, 2.4, 0, 8.7], [0, 2.4, 4.4, 1.2, 0, 0.75], [0, 1, 4.4, 2, 0, 0.75]],
  exedra: [...Array.from({ length: 14 }, (_, i) => { const a = pi / 2 + ((i + 0.5) * pi) / 14; return [sin(a) * 11.35, cos(a) * 11.35, 2.6, 0.5, 0, 5.2, a] }), ...Array.from({ length: 13 }, (_, i) => { const a = pi / 2 + 0.025 + (i * pi) / 12.4; return [sin(a) * 8.3, cos(a) * 8.3, 0.46, 0.46, 0, 4.2] }), ...[-9.8, 9.8].map((x) => [x, 0.1, 3.7, 0.4, 0, 5]), ...[0.75, 1, 1.25].map((k) => [sin(k * pi) * 10.4, cos(k * pi) * 10.4, 0.9, 0.9, 0, 3])],
  longwall: [[0, 0, 10, 0.55, -0.6, 2.9]], villa: [[0, -0.8, 17, 8.4, 0, 6], ...[-3, -1.1, 1.1, 3].map((x) => [x, 5.5, 0.46, 0.46, 0, 3.4])], tower: [[0, 0, 8.4, 8.4, 0, 24]], obelisk: [[0, 0, 3, 3, 0, 16]],
  dome: [[0, 4.7, 23.6, 8.6, 0, 9.5], [0, -4.6, 13.8, 9.8, 0, 14], [0, -4.6, 9.8, 13.8, 0, 14]], auditorium: [[0, -9.4, 10.6, 18.8, 0, 6.4], [0, -21.4, 7.6, 5.4, 0, 6.4]],
  house: [[0, -1.8, 22.1, 8.5, 0, 7], ...[10.4, 7.5, 4.5, 1.6].flatMap((x) => [-x, x].map((u) => [u, 5.3, 0.42, 0.42, 0, 3]))], footing: [],
  guard: [[0, 0, 0.6, 0.6, 0, 1.9]],
  gardener: [[0, 0, 0.6, 0.6, 0, 1.9]], waterer: [[0, 0, 0.6, 0.6, 0, 1.9]], reader: [[0, 0, 0.6, 0.6, 0, 1.9]], flight: [],
}
// What a piece's own floor adds under his feet: (u, v) -> metres, or 0
export const lift = { house: (u, v) => (abs(u) < 11.4 && abs(v) < 6.3 ? 0.16 : 0), tholos: (u, v) => { const r = hypot(u, v); return r < 3.25 ? 0.49 : r < 3.55 ? 0.33 : r < 3.85 ? 0.16 : 0 }, exedra: (u, v) => (v < 0.05 && hypot(u, v) > 7.95 && hypot(u, v) < 11.6 ? 0.16 : 0), villa: (u, v) => (abs(u) < 3.5 && v > 3.4 && v < 5.9 ? 0.16 : 0), pavilion: (u, v) => (abs(u) < 3.5 && abs(v) < 3.5 ? 0.16 : 0), stoa: (u, v) => (abs(v) < 2.2 && abs(u) < 2.5 ? 0.12 : 0) }
// Roofs over his head, for the lens: [half width, half depth, underside, top]
export const roofs = { house: [11.35, 5.95, 2.9, 4.3], tholos: [3.3, 3.3, 4.2, 7.5], pavilion: [3.8, 3.8, 3.7, 6.4], gate: [3.4, 1, 3.3, 4.6], stoa: [2.5, 2.4, 3.4, 5.1], pergola: [2.2, 1.7, 2.75, 3.4] }
// Plants: [bottom of the crown, top, radius, half width of the trunk]. Trunks stop him, crowns may not come between him and the lens.
export const crown = { pineA: [10, 13.4, 5, 0.4], pineB: [8.8, 11.8, 4.9, 0.4], pineSmallA: [6.2, 8.6, 3.9, 0.3], pineSmallB: [5.5, 7.7, 3.2, 0.3], cypressA: [0.6, 10, 1.1, 0.45], cypressB: [0.6, 7.6, 1, 0.4], cypressSlim: [0.6, 6.2, 0.6, 0.3], oliveA: [2.5, 4.7, 2.2, 0.35], oliveB: [2.5, 4.4, 2.6, 0.35], holmA: [3.5, 8.3, 3.5, 0.45], holmB: [3.9, 9.3, 3.3, 0.45], plane: [5.1, 11.2, 4.7, 0.55], fig: [2.3, 4.6, 2.4, 0.3], pomegranate: [2.3, 4.6, 2.4, 0.3], laurel: [1, 5.1, 1.1, 0.35], willow: [1.5, 4.3, 1.7, 0.35], orchard: [2, 3.8, 3, 0], well: [0, 2.5, 0.9, 0.85], hives: [0, 1.7, 1.5, 0.8], priapus: [0, 3, 0.5, 0.4], cistern: [0, 1.7, 1.5, 1.2], vines: [0, 1.9, 0.6, 0] }
export const LINES = ['footing', 'wall', 'longwall', 'low', 'boxhedge', 'rail', 'stoa', 'hedge', 'pergola'], GROUND = ['gravel', 'lawn', 'flags', 'earth'], FOLK = ['guard', 'gardener', 'waterer', 'reader']
const hash = (a, b = 0, c = 0) => { const v = sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - down(v) }
const toDist = ([x, z], [a, b], [c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2 || 1, t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); return hypot(x - a - (c - a) * t, z - b - (d - b) * t) }
export const plantsOf = 'horti'
export function lay(G) {
  const [W, D] = G.size, floors = G.floors || [], pieces = [], plants = [], solid = [], stairs = [], over = [], X = W / 2, Z = D / 2
  const K = G.curve && (() => { const { x, half, z0, z1, deep, y } = G.curve, R = (half * half + deep * deep) / (2 * deep), cz = z1 - deep + R; return { x, half, z0, z1, deep, y, R, cz, at: (u) => cz - Math.sqrt(R * R - (u - x) ** 2) } })()
  const ground = (x, z) => { if (K && abs(x - K.x) < K.half && z > K.z0 - 0.01 && z < K.z1) return z <= K.at(x) ? K.y : 0; let y = 0; for (const [a, b, c, d, h] of floors) if (x > a - 1e-6 && x < b + 1e-6 && z > c - 1e-6 && z < d + 1e-6) y = h; return y }
  const put = (k, x, z, yaw = 0, sx = 1, sy = 1, sz = 1, y = ground(x, z)) => {
    pieces.push({ k, x, y, z, yaw, sx, sy, sz }); const c = cos(yaw), s = sin(yaw), at = (u, v) => [x + u * sx * c + v * sz * s, z - u * sx * s + v * sz * c]
    for (const [u, v, w, d, from, to, turn = 0] of boxes[k.replace(/N$/, '')] || []) { const [a, b] = at(u, v); solid.push([a, b, w * sx, d * sz, y + from * sy, y + to * sy, yaw + turn]) }
    if (lift[k] || roofs[k]) over.push({ k, x, y, z, yaw, c, s, sx, sz })
  }
  const line = (k, x0, z0, x1, z1, y, sy = 1) => { const l = hypot(x1 - x0, z1 - z0), n = max(1, round(l / size[k][0])), yaw = atan2(-(z1 - z0), x1 - x0), s = l / n / size[k][0]; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; put(k === 'retain' && n > 2 && i % 3 === 1 ? 'retainN' : k, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, yaw, s, sy, 1, y) } return yaw }
  // ---- the ground: every terrace its own lawn, in squares of 24 at most, cut where a higher one stands on it
  let layer = 0
  const tiles = (k, x0, x1, z0, z1, y, up) => { const n = max(1, ceil((x1 - x0) / 24)), m = max(1, ceil((z1 - z0) / 24)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) put(k, x0 + ((x1 - x0) * (i + 0.5)) / n, z0 + ((z1 - z0) * (j + 0.5)) / m, 0, (x1 - x0) / n / 6, 1, (z1 - z0) / m / 6, y + up) }
  if (G.lawn !== false) tiles(G.lawn || 'lawn', -X, X, -Z, Z, 0, 0.03)
  for (const [a, b, c, d, y] of floors) tiles(G.lawn || 'lawn', a, b, c, d, y, 0)
  if (K) { // its bays, the ground behind them in strips, and a wall down each end
    const A = Math.asin(K.half / K.R), n = 2 * round((A * K.R) / 4.4 - 0.5) + 1, step = (2 * A) / n, wide = (2 * K.R * sin(step / 2)) / 4.4, Q = K.R * cos(step / 2)
    for (let i = 0; i < n; i++) { const a = -A + step * (i + 0.5), x = K.x + sin(a) * Q, z = K.cz - cos(a) * Q; put(i % 3 === (n >> 1) % 3 ? 'bayFigure' : 'bay', x, z, -a, wide, 1, 1, 0) }
    for (let i = 0, m = ceil(K.half / 1.3); i < m; i++) { const w = (2 * K.half) / m, x = K.x - K.half + w * (i + 0.5), z = K.at(x) - 0.9; put(G.lawn || 'lawn', x, (K.z0 + z) / 2, 0, w / 6, 1, (z - K.z0) / 6, K.y - 0.02) }
  }
  // ---- stairs, then the terraces' walls along every edge that drops, open where a stair comes up
  for (const [x, z, yaw = 0, wide = 4] of G.stairs || []) {
    const dx = sin(yaw), dz = cos(yaw), top = ground(x - dx * 0.3, z - dz * 0.3), foot = ground(x + dx * 0.3, z + dz * 0.3), h = top - foot, n = max(1, round(h / RISE)), run = n * RUN
    for (let i = 0; i < n; i++) put('flight', x + dx * RUN * i, z + dz * RUN * i, yaw, wide / 4, h / n / RISE, 1, top - (h / n) * (i + 1))
    stairs.push({ x, z, yaw, dx, dz, wide, top, foot, run }); for (const s of [-1, 1]) solid.push([x + (dx * run) / 2 + dz * s * wide * 0.55, z + (dz * run) / 2 - dx * s * wide * 0.55, wide * 0.1, run, foot, top + 0.42, yaw])
  }
  const STEP = 0.5
  for (const [a, b, c, d, y] of K ? [...floors, [K.x - K.half, K.x + K.half, K.z0, K.z1, K.y]] : floors) for (const [x0, z0, x1, z1, nx, nz] of [[a, d, b, d, 0, 1], [b, c, a, c, 0, -1], [b, d, b, c, 1, 0], [a, c, a, d, -1, 0]]) {
    // (the front on your right hand: along +x it looks to +z)
    const l = hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / l, ez = (z1 - z0) / l, n = round(l / STEP); let from = null, low = 0
    for (let i = 0; i <= n; i++) {
      const t = min(l, (i + 0.5) * (l / n)), x = x0 + ex * t, z = z0 + ez * t, own = i < n && ground(x - nx * 0.25, z - nz * 0.25) === y, out = ground(x + nx * 0.25, z + nz * 0.25), drop = own && out < y - 0.2 && !(K && nz > 0 && abs(x - K.x) < K.half && z > K.z0 - 1) && !stairs.some((q) => abs((x - q.x) * q.dz - (z - q.z) * q.dx) < q.wide * 0.6 && abs((x - q.x) * q.dx + (z - q.z) * q.dz) < 0.4 && abs(q.dx * nx + q.dz * nz) > 0.7)
      if (from !== null && (!drop || out !== low)) { const T = (i * l) / n; if (T - from > 0.4) edge(x0 + ex * from, z0 + ez * from, x0 + ex * T, z0 + ez * T, nx, nz, y, low); from = null }
      if (drop && from === null) (from = (i * l) / n), (low = out)
    }
  }
  function edge(x0, z0, x1, z1, nx, nz, y, low) {
    const l = hypot(x1 - x0, z1 - z0), n = max(1, round(l / 6)), yaw = atan2(-(z1 - z0), x1 - x0), rows = max(1, round((y - low) / 3.9))
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; for (let r = 0; r < rows; r++) pieces.push({ k: n > 2 && r === 0 && i % 5 === 1 && y - low > 2.4 ? 'retainN' : 'retain', x, y: low + ((y - low) / rows) * r, z, yaw, sx: l / n / 5, sy: (y - low) / rows / 2.6, sz: 1 })
      if (G.rail !== false) put('rail', x - nx * 0.25, z - nz * 0.25, yaw, l / n / 5, 1, 1, y + 0.14) }
    solid.push([(x0 + x1) / 2 - nx * 0.25, (z0 + z1) / 2 - nz * 0.25, l, 0.5, low, y + 0.9, yaw])
  }
  // ---- the rows
  const rows = G.rows || [], later = []
  const tree = (k, x, z, { s = 1, yaw = hash(x, z) * 6.283, sx = 1, sy = 1, sz = 1, y = 0 } = {}) => { plants.push({ k, x, y: ground(x, z) + y - 0.04, z, yaw, sx: s * sx, sy: s * sy, sz: s * sz }); const q = crown[k]; if (q?.[3]) solid.push([x, z, q[3] * 2 * s, q[3] * 2 * s, ground(x, z) - 0.5, ground(x, z) + min(q[1], max(q[0], 1.6)), 0]) }
  for (const [k, ...a] of rows) {
    if (GROUND.includes(k)) tiles(k, a[0], a[1], a[2], a[3], ground((a[0] + a[1]) / 2, (a[2] + a[3]) / 2), 0.06 + 0.012 * (a[4] ?? layer++ % 9))
    else if (k === 'pool') { const [x0, x1, z0, z1] = a, turn = z1 - z0 > x1 - x0, l = turn ? z1 - z0 : x1 - x0, w = (turn ? x1 - x0 : z1 - z0) / 4, n = max(1, round((l - 2) / 5)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, yaw = turn ? -pi / 2 : 0, at = (u) => (turn ? [cx, cz + u] : [cx + u, cz])
      for (let i = 0; i < n; i++) put('pool', ...at(((i + 0.5) / n - 0.5) * (l - 2)), yaw, (l - 2) / n / 5, 1, w); put('poolend', ...at(l / 2 - 0.5), yaw, 1, 1, w); put('poolend', ...at(0.5 - l / 2), yaw + pi, 1, 1, w) }
    else if (k === 'hedge') { const [x0, z0, x1, z1] = a, l = hypot(x1 - x0, z1 - z0), n = max(1, round(l / 4)), yaw = atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; plants.push({ k, x, y: ground(x, z) - 0.02, z, yaw, sx: l / n / 4, sy: 1, sz: 1 }); solid.push([x, z, l / n, 1.5, ground(x, z), ground(x, z) + 2.2, yaw]) } }
    else if (k === 'pergola') { const [x0, z0, x1, z1] = a, l = hypot(x1 - x0, z1 - z0), n = max(1, round(l / 4.4)), yaw = atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, sx = l / n / 4.4, y = ground(x, z); plants.push({ k, x, y, z, yaw, sx, sy: 1, sz: 1 }); over.push({ k, x, y, z, yaw, c: cos(yaw), s: sin(yaw), sx, sz: 1 }); for (const [u, v, w, d, f, g] of boxes.pergola) solid.push([x + u * sx * cos(yaw) + v * sin(yaw), z - u * sx * sin(yaw) + v * cos(yaw), w, d, y + f, y + g, yaw]) } }
    else if (k === 'stoa') { const yaw = line(k, ...a), [x0, z0, x1, z1] = a; for (const [x, z] of [[x0, z0], [x1, z1]]) put('stoaend', x, z, yaw) }
    else if (k === 'footing') line(k, ...a.slice(0, 4), -0.5, a[4])
    else if (LINES.includes(k)) line(k, ...a)
    else if (k === 'plant') tree(...a)
    else if (k === 'row') { const [p, x0, z0, x1, z1, step, o] = a, l = hypot(x1 - x0, z1 - z0), n = max(1, round(l / step)), list = [p].flat(); for (let i = 0; i <= n; i++) tree(list[i % list.length], x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, o) }
    else if (k === 'grove') later.push(a)
    else if (k === 'person') put(a[0], a[1], a[2], a[3] || 0)
    else put(k, a[0], a[1], a[2] || 0, ...Array(3).fill(a[3] || 1))
  }
  // ---- groves last: they keep off the ways, whatever is solid, the stairs and the terraces' edges, and their crowns off the line from the lens to him
  const ways = G.ways || [], onWay = (x, z) => min(99, ...ways.flatMap((w) => w.slice(1).map((q, i) => toDist([x, z], w[i], q))))
  const near = (x, z, r) => solid.some(([u, v, w, d, , , t]) => { const c = cos(t), s = sin(t), a = x - u, b = z - v; return abs(a * c - b * s) < w / 2 + r && abs(a * s + b * c) < d / 2 + r })
  for (const [list, x0, x1, z0, z1, step, { s = 1, share = 1 } = {}] of later) for (let x = x0 + step / 2, i = 0; x < x1; x += step, i++) for (let z = z0 + step / 2, j = 0; z < z1; z += step, j++) {
    if (hash(i, j, x0 + z0) > share) continue
    const a = x + (hash(i, j, 1) - 0.5) * step * 0.5, b = z + (hash(i, j, 2) - 0.5) * step * 0.5, k = list[down(hash(i, j, 3 + x0) * list.length)], r = crown[k]?.[3] ?? 1.2, flat = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([p, q]) => ground(a + p, b + q) === ground(a, b))
    if (!flat || near(a, b, r + 0.5) || onWay(a, b) < HALF + r + 0.5 || stairs.some((q) => hypot(a - q.x, b - q.z) < q.run + 2) || abs(a) > X - 1 || abs(b) > Z - 1) continue
    if (crown[k] && hidden(k, a, b, s)) continue
    tree(k, a, b, { s: s * (0.9 + 0.2 * hash(i, j, 5)) })
  }
  // Would a tree here stand before him on a way? The lens is 25 back and 8 up, towards +z.
  function hidden(k, x, z, s = 1) { const [lo, hi, r] = crown[k].map((v) => v * s), y = ground(x, z); return ways.some((w) => w.slice(1).some((q, i) => { const p = w[i], n = ceil(hypot(q[0] - p[0], q[1] - p[1]) / 1.5); for (let j = 0; j <= n; j++) { const a = p[0] + ((q[0] - p[0]) * j) / n, b = p[1] + ((q[1] - p[1]) * j) / n, e = z - b; if (e < 0.5 || e > 26 || abs(x - a - e * 0.14) > r) continue; const g = ground(a, b), sight = g + 2 + e * 0.232; if (sight > y + lo && sight < y + hi) return true } return false })) }
  // ---- heights
  const slope = (x, z) => { for (const q of stairs) { const a = (x - q.x) * q.dx + (z - q.z) * q.dz, b = (x - q.x) * q.dz - (z - q.z) * q.dx; if (a > -0.05 && a < q.run && abs(b) < q.wide / 2) return q.top - ((q.top - q.foot) * max(0, a)) / q.run } return null }
  const on = (x, z) => { let h = 0; for (const o of over) if (lift[o.k]) { const a = x - o.x, b = z - o.z; h = max(h, lift[o.k]((a * o.c - b * o.s) / o.sx, (a * o.s + b * o.c) / o.sz)) } return h }
  const height = (x, z) => (abs(x) > X || abs(z) > Z ? 0 : slope(x, z) ?? ground(x, z) + on(x, z))
  const ceiling = (x, z) => { let h = 99; for (const o of over) { const R = roofs[o.k]; if (!R) continue; const a = x - o.x, b = z - o.z; if (abs(a * o.c - b * o.s) < R[0] * o.sx && abs(a * o.s + b * o.c) < R[1] * o.sz) h = min(h, o.y + R[2]) } return h }
  return { pieces, plants, solid, stairs, height, slope: (x, z) => slope(x, z), ground, ceiling, over, hidden, ways, near }
}
