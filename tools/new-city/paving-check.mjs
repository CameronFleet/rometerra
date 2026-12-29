// Is the ground, or a wall's or cliff's top, drawn over a street anywhere? The very triangles that are drawn, a point every
// half metre, without a browser.
//   ROME_MAP=2 node tools/new-city/paving-check.mjs [--list]     exit code 1 if it is
const nothing = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : nothing), apply: () => nothing, set: () => true })
globalThis.document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => new Proxy({}, { get: (t, k) => (k === 'createImageData' || k === 'getImageData' ? (w, h) => ({ data: new Uint8ClampedArray((w > 0 && h > 0 ? w * h : 512 * 512) * 4) }) : () => nothing), set: () => true }) }) }
const T = await import('three')
const { PLAN } = await import('../../src/city/city-plan.js')
const { elevation, bounds } = await import('../../src/map/geography.js')
const { streetLines } = await import('../../src/city/world.js')
const { homes } = await import('../../src/buildings/houses.js')
const { paving, frontsOf } = await import('../../src/terrain/paving.js')
const { colAt, rowAt } = await import('../../src/map/geography.js'), { GRID } = await import('../../src/map/extent.js')
const ORIGIN = [Math.round(colAt(0)), Math.round(rowAt(0))], wanted = new Map()
const { splitter, piece, pieces } = await import('../../src/terrain/land.js')
const { stairs } = await import('../../src/terrain/stairs.js'), { viae } = await import('../../src/map/viae.js')
const { walls, byWall } = await import('../../src/terrain/retaining.js')
const STEP = 0.5, W = Math.round((bounds[1] - bounds[0]) / STEP) + 1, D = Math.round((bounds[3] - bounds[2]) / STEP) + 1
const street = new Float32Array(W * D).fill(-1e3), over = new Float32Array(W * D).fill(-1e3), wall = new Float32Array(W * D).fill(-1e3), from = new Uint8Array(W * D)
const next = new Float32Array(W * D).fill(-1e3) // the paving just under the topmost
function lay(a, b, c, into, mark) {
  const x0 = Math.max(0, Math.ceil((Math.min(a[0], b[0], c[0]) - bounds[0]) / STEP)), x1 = Math.min(W - 1, Math.floor((Math.max(a[0], b[0], c[0]) - bounds[0]) / STEP))
  const z0 = Math.max(0, Math.ceil((Math.min(a[2], b[2], c[2]) - bounds[2]) / STEP)), z1 = Math.min(D - 1, Math.floor((Math.max(a[2], b[2], c[2]) - bounds[2]) / STEP))
  const det = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])
  if (Math.abs(det) < 1e-9) return
  for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
    const x = bounds[0] + i * STEP - a[0], z = bounds[2] + j * STEP - a[2]
    const u = (x * (c[2] - a[2]) - (c[0] - a[0]) * z) / det, v = ((b[0] - a[0]) * z - x * (b[2] - a[2])) / det
    if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
    const y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, k = j * W + i
    if (into === street && Math.abs(y - into[k]) > 2e-4) next[k] = Math.max(next[k], Math.min(y, into[k]))
    if (y > into[k]) { into[k] = y; if (mark) from[k] = mark }
  }
}
function mesh(m, into, lifted, mark) {
  const p = m.geometry.attributes.position, list = m.geometry.index, at = (i) => { const n = list ? list.getX(i) : i, x = p.getX(n), z = p.getZ(n); return [x, p.getY(n) + (lifted ? elevation(x, z) : 0), z] }
  for (let n = 0, end = (list || p).count; n < end; n += 3) lay(at(n), at(n + 1), at(n + 2), into, mark)
}
const scene = new T.Scene(), t0 = performance.now()
const kinds = ['lava', 'slab', 'plain', 'step']
const laid = paving(scene, { fronts: frontsOf(homes), whole: true })
const t1 = performance.now()
for (const m of laid.meshes) if (m.userData.kind !== 'rut') mesh(m, street, true, 1 + kinds.indexOf(m.userData.kind))
// A crack between two pieces of roadway: a spot with no paving at all, and roadway within a metre on both sides of it.
const cracks = []
for (let j = 2; j < D - 2; j++) for (let i = 2; i < W - 2; i++) {
  const k = j * W + i
  if (street[k] > -900) continue
  if ([[1, 0], [0, 1], [1, 1], [1, -1]].some(([a, b]) => [1, 2].some((n) => from[k + n * (b * W + a)] === 1) && [1, 2].some((n) => from[k - n * (b * W + a)] === 1))) cracks.push([bounds[0] + i * STEP, bounds[2] + j * STEP])
}
if (process.argv.includes('--cracks')) { await new Promise((done) => process.stdout.write(JSON.stringify(cracks) + '\n', done)); process.exit(0) }
// Two layers of paving too close together flicker as the camera moves.
if (!process.argv.includes('--sink')) {
  const thin = [], by = [0, 0, 0, 0, 0]
  for (let k = 0; k < street.length; k++) {
    const h = street[k] - next[k]
    if (next[k] < -900) continue
    by[h < 0.003 ? 0 : h < 0.006 ? 1 : h < 0.01 ? 2 : h < 0.02 ? 3 : 4]++
    if (h < 0.01) thin.push([h, bounds[0] + (k % W) * STEP, bounds[2] + Math.floor(k / W) * STEP])
  }
  console.log('two layers of paving, by the height between them: under 3 mm', by[0], ', 3-6 mm', by[1], ', 6-10 mm', by[2], ', 1-2 cm', by[3], ', more', by[4], 'spots')
  if (process.argv.includes('--list')) for (const [h, x, z] of thin.sort((a, b) => a[0] - b[0]).filter((_, i) => i % Math.ceil(thin.length / 12) === 0)) console.log('   ', (h * 1000).toFixed(1), 'mm at', x, z, streetLines.nearestPoint(x, z, 9)?.q.via.key)
}
const cut = splitter((x, z) => (streetLines.nearestPoint(x, z, 18)?.d ?? 99) < 12)
// Walls, cliffs, stairs and plants: the kit's middle versions, where they stand. (A stair over a street is where the one
// begins on the end of the other.)
const { stairThings, wallThings, plantThings, depthAt, CLIFF_DEEP } = await import('../../src/buildings/hill-kit.js')
const { plan, take } = await import('../../models/hills-far.js'), { room } = await import('../../src/buildings/town-mesh.js')
const kit = room(plan), what = new Map()
{ const q = take(); kit.fill('far', q.far); kit.fill('mid', q.mid) }
const set = { walls: wallThings(), stairs: stairThings(), plants: plantThings() }
const names = ['wall', 'stair', 'plant']
const who = new Uint8Array(W * D)
;[set.walls.things, set.stairs, set.plants].forEach((list, n) => {
  const before = Float32Array.from(wall)
  for (const o of list) for (const p of o.parts) {
    if (p.placed) continue // (the plan stands it there itself: a fountain on the slabs at the foot of a stair, say)
    const m = kit.models[p.k], [first, count] = m.mid, c = Math.cos(p.yaw), s = Math.sin(p.yaw)
    const at = (i) => { const k = kit.index[i] * 4, u = kit.pos[k] * m.u * p.sx, y = kit.pos[k + 1] * m.u * p.sy, v = kit.pos[k + 2] * m.u * p.sz; return [p.x + u * c + v * s, p.y + y + (p.lean || 0) * u, p.z - u * s + v * c] }
    for (let i = first; i < first + count; i += 3) lay(at(i), at(i + 1), at(i + 2), wall)
  }
  for (let k = 0; k < wall.length; k++) if (wall[k] > before[k]) who[k] = n
})
for (const q of set.walls.banks) { const [a, b, c, d] = q.map(([x, z, y]) => [x, y + 0.02, z]); lay(a, b, c, wall), lay(a, c, d, wall) }
let triangles = 0, paved = 0, bad = []
// --sink: works out how far the drawn ground must be sunk under the paving, and prints it for the converter.
const sinking = process.argv.includes('--sink'), MOST = 0.6
// Behind the face of a terrace wall the drawn ground stays down until it is well under the wall's top: a square of it that
// began to rise there would show before the face. A rock face is hollow and leans back, so there it stays down as far as the
// rock reaches, but for the last height point.
const under = (w, q, t) => (w.rock ? Math.max(2.2, Math.min(...[-3, -1.5, 0, 1.5, 3].map((u) => depthAt(q, Math.max(0, Math.min(q.l, t + u)), CLIFF_DEEP))) - 1.6) : 2.2)
if (sinking) for (const w of walls) for (const q of w.segs) {
  const [i0, i1] = [q.x, q.x + q.dx * q.l].sort((a, b) => a - b), [j0, j1] = [q.z, q.z + q.dz * q.l].sort((a, b) => a - b)
  for (let j = Math.floor(rowAt(j0 - 3)); j <= rowAt(j1 + 3); j++) for (let i = Math.floor(colAt(i0 - 3)); i <= colAt(i1 + 3); i++) {
    const x = (i - GRID.col) * GRID.pitch, z = (j - GRID.row) * GRID.pitch, at = byWall(q, x, z, 6)
    if (!at || at.back <= 0 || at.back > under(w, q, (x - q.x) * q.dx + (z - q.z) * q.dz)) continue
    const down = Math.ceil((elevation(x, z) - at.foot) * 100) / 100, k = j * GRID.width + i
    if (down > 0.15 && down > (PLAN.sunk.get(k) || 0)) PLAN.sunk.set(k, down)
  }
}
// And beside a stair: its flank stands in the ground of its own side, not in a spike of grass that reaches up to it.
if (sinking) for (const o of stairs) for (const q of o.segs) {
  const xs = [q.x, q.x + q.dx * q.l], zs = [q.z, q.z + q.dz * q.l], far = o.half + 1.3
  for (let j = Math.floor(rowAt(Math.min(...zs) - far)); j <= rowAt(Math.max(...zs) + far); j++) for (let i = Math.floor(colAt(Math.min(...xs) - far)); i <= colAt(Math.max(...xs) + far); i++) {
    const x = (i - GRID.col) * GRID.pitch, z = (j - GRID.row) * GRID.pitch, t = (x - q.x) * q.dx + (z - q.z) * q.dz, off = (z - q.z) * q.dx - (x - q.x) * q.dz
    if (t < 0 || t > q.l || Math.abs(off) > far) continue
    const other = viae.some((v) => v !== o.via && !v.stairs && v.segs.some((r) => { const a = (x - r.x) * r.dx + (z - r.z) * r.dz; return a > -1 && a < r.l + 1 && Math.abs((z - r.z) * r.dx - (x - r.x) * r.dz) < v.half + 1.6 }))
    if (other) continue
    const side = (s) => Math.min(...[2.2, 3.4].map((w) => elevation(q.x + q.dx * t - q.dz * s * (o.half + w), q.z + q.dz * t + q.dx * s * (o.half + w))))
    const low = Math.abs(off) < o.half - 0.8 ? Math.min(side(-1), side(1)) : side(Math.sign(off)), down = Math.ceil((elevation(x, z) - low) * 100) / 100, k = j * GRID.width + i
    if (down > 0.15 && down > (PLAN.sunk.get(k) || 0)) PLAN.sunk.set(k, down)
  }
}
for (let round = 0; round < 12; round++) {
  over.fill(-1e3)
  triangles = paved = 0
  bad = []
  for (const [x, z] of pieces()) {
    const { pos, index } = piece(x, z, cut), at = (n) => [pos[n * 3], pos[n * 3 + 1] - 0.078 + elevation(pos[n * 3], pos[n * 3 + 2]), pos[n * 3 + 2]]
    for (let n = 0; n < index.length; n += 3) lay(at(index[n]), at(index[n + 1]), at(index[n + 2]), over)
    triangles += index.length / 3
  }
  for (let k = 0; k < street.length; k++) {
    if (street[k] < -900) continue
    paved++
    if (wall[k] > over[k] && names[who[k]] === 'stair') continue
    if (wall[k] > over[k] && names[who[k]] === 'plant' && wall[k] - street[k] > 1.8) continue // (a crown, or a bush on the terrace above, over the street: nothing stands on it)
    const by = Math.max(over[k], wall[k]) - street[k]
    if (by > -0.004) bad.push([bounds[0] + (k % W) * STEP, bounds[2] + Math.floor(k / W) * STEP, by, wall[k] > over[k] ? names[who[k]] : 'ground', kinds[from[k] - 1]])
  }
  if (!sinking) break
  let more = 0
  for (const [x, z, by, what] of bad) {
    if (what !== 'ground' || by > MOST) continue
    // The corners of the drawn square it lies in.
    for (const [ox, oz] of [[0.01, 0.01], [-0.01, 0.01], [0.01, -0.01], [-0.01, -0.01]]) { // (on an edge: those of both)
    const col = Math.floor(colAt(x + ox)), row = Math.floor(rowAt(z + oz)), i = col - ((((col - ORIGIN[0]) % 4) + 4) % 4), j = row - ((((row - ORIGIN[1]) % 4) + 4) % 4)
    const s = round > 5 ? 4 : 4 / cut(i, j), a = i + Math.floor((col - i) / s) * s, b = j + Math.floor((row - j) / s) * s
    for (const [p, q] of [[a, b], [a + s, b], [a, b + s], [a + s, b + s]]) {
      const k = q * GRID.width + p, was = PLAN.sunk.get(k) || 0
      more++
      wanted.set(k, Math.max(was, wanted.get(k) || 0, Math.min(Math.max(was, 2 * MOST), was + Math.ceil((by + 0.015) * 100) / 100)))
    }
    }
  }
  if (!more) break
  for (const [k, v] of wanted) PLAN.sunk.set(k, v)
  wanted.clear()
}
if (sinking) { const list = JSON.stringify([...PLAN.sunk].map(([k, m]) => [k, Math.round(m * 100)]).sort((a, b) => a[0] - b[0])); await new Promise((done) => process.stdout.write(list + '\n', done)); process.exit(0) } // (a pipe takes 64 KB at a time)
const area = (n) => (n * STEP * STEP).toFixed(1)
console.log(`${area(paved)} sq m of paving (${Math.round(t1 - t0)} ms to lay, ${laid.triangles} triangles); ground ${triangles} triangles; covered ${area(bad.length)} sq m`)
// And does the ground hide a wall's face? Half a metre before it, against the foot the plan gives it.
let long = 0, hidden = 0
const spots = []
for (const w of walls) for (const q of w.segs) for (let t = 0.5; t < q.l; t++) {
  const x = q.x + q.dx * t - q.dz * 0.4, z = q.z + q.dz * t + q.dx * 0.4, k = Math.round((z - bounds[2]) / STEP) * W + Math.round((x - bounds[0]) / STEP), foot = q.f0 + ((q.f1 - q.f0) * t) / q.l, top = q.t0 + ((q.t1 - q.t0) * t) / q.l
  long++
  const by = over[k] - foot
  if (by > Math.max(0.5, (top - foot) * 0.25)) hidden++, spots.push([by, x, z, w.id])
}
// A cliff's rock leans back: is the ground before it anywhere, seen from the front? Every half metre behind the line.
let rocks = 0, lost = 0
for (const w of walls) if (w.rock) for (const q of w.segs) for (let t = 0.5; t < q.l; t++) for (let back = 0.5; back < depthAt(q, t, CLIFF_DEEP) - 1.5; back += 0.5) {
  const k = Math.round((q.z + q.dz * t - q.dx * back - bounds[2]) / STEP) * W + Math.round((q.x + q.dx * t + q.dz * back - bounds[0]) / STEP)
  rocks++
  if (over[k] > wall[k] + 0.05 && over[k] > q.f0 + ((q.f1 - q.f0) * t) / q.l + 1) lost++ // (at the foot, before its hollows, the ground is meant to be seen)
}
console.log(`cliffs: the ground lies over the rock at ${((lost / rocks) * 100).toFixed(1)}% of it`)
console.log(`walls: ${long} m, a quarter of the face or more under the ground along ${hidden} m`)
if (process.argv.includes('--list')) for (const [by, x, z, id] of spots.sort((a, b) => b[0] - a[0]).filter((_, i) => i % 8 === 0).slice(0, 14)) console.log('  ', id, by.toFixed(1), 'm at', x.toFixed(0), z.toFixed(0), 'street', JSON.stringify((({ q, d }) => [q.via.key, +d.toFixed(1)])(streetLines.nearestPoint(x, z, 60) || { q: { via: {} }, d: 0 })))
{
  const spots = new Map()
  for (const [x, z] of cracks) { const k = Math.round(x / 12) + ',' + Math.round(z / 12); (spots.get(k) || spots.set(k, []).get(k)).push([x, z]) }
  console.log(`cracks between pieces of roadway: ${cracks.length} spots in ${spots.size} places`)
  if (process.argv.includes('--list')) for (const l of [...spots.values()].sort((a, b) => b.length - a.length).slice(0, 12)) console.log('   ', l.length, 'at', l[0].join(), streetLines.nearestPoint(...l[0], 9)?.q.via.key)
}
// Every stair has paving at both its ends, all its width.
{
  const bare = []
  for (const o of stairs) for (const [q, s, dir] of [[o.segs[0], 0, -1], [o.segs.at(-1), o.segs.at(-1).l, 1]]) {
    let n = 0
    for (const out of [0.5, 1, 1.5]) for (const w of [-0.7, 0, 0.7]) {
      const x = q.x + q.dx * (s + dir * out) - q.dz * o.half * w, z = q.z + q.dz * (s + dir * out) + q.dx * o.half * w
      if (street[Math.round((z - bounds[2]) / STEP) * W + Math.round((x - bounds[0]) / STEP)] < -900) n++
    }
    if (n) bare.push(o.key + (dir < 0 ? ' foot' : ' top') + ' ' + n + ' of 9')
  }
  console.log('stair ends with bare ground before them:', bare.length ? bare.join('; ') : 'none')
}
const tally = {}
for (const b of bad) { const k = b[3] + ' over ' + b[4]; tally[k] = (tally[k] || 0) + 1 }
for (const k in tally) console.log('  ' + k, area(tally[k]))
if (process.argv.includes('--list')) {
  const spots = new Map()
  for (const b of bad) { const k = Math.round(b[0] / 24) + ',' + Math.round(b[1] / 24); const s = spots.get(k) || spots.set(k, { n: 0, most: 0 }).get(k); s.n++; if (b[2] > s.most) (s.most = b[2]), (s.at = b) }
  for (const s of [...spots.values()].sort((a, b) => b.n - a.n).slice(0, 40)) console.log(' ', area(s.n), 'sq m, at most', s.most.toFixed(2), 'm at', s.at[0], s.at[1], s.at[3], 'over', s.at[4], 'street', JSON.stringify((({ q, d }) => [q.via.key, +d.toFixed(1)])(streetLines.nearestPoint(s.at[0], s.at[1], 30) || { q: { via: {} }, d: 0 })))
}
process.exit(bad.length ? 1 : 0) // (one that only just clears counts as covered: 4 mm)
