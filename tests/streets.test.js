// M2-W11 (streets): no street runs through a building, and the houses face their streets.
// Cameron, after playtesting: "the roads sometimes just go straight through buildings ... All of the
// buildings as well seem oriented with their entrances to the south for the most part."
import test from 'node:test'
import assert from 'node:assert/strict'
import { known, atMost } from './known-faults.js'
import { smaller } from './old-map.js'
import { objects, sites, shops, aquilaHouse, walkable, zones } from '../src/city/world.js'
import { viae } from '../src/map/viae.js'
import { network } from '../src/city/traffic.js'
import { monuments } from '../src/landmarks/monuments.js'

// Buildings: every house and shop, and every landmark, monument or district lot (people, workshops,
// gathering spots and loose props such as stalls, pots and trees are not buildings).
const LOOSE = new Set(['stall', 'pot', 'cypress', 'crates', 'standard', 'statue', 'pine', 'pier'])
const buildings = objects.filter(
  (o) =>
    !LOOSE.has(o.kind) &&
    (o.kind === 'house' || !sites[o.kind] || sites[o.kind].type === 'land') &&
    Math.min(o.width ?? o.w, o.depth ?? o.d) >= 2.5,
)
const frame = (o) => ({ x: o.x, z: o.z, w: o.width ?? o.w, d: o.depth ?? o.d, yaw: o.yaw || 0 })
function rect(o, pad = 0) {
  const { x, z, w, d, yaw } = frame(o),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => [x + a * (w / 2 + pad) * c + b * (d / 2 + pad) * s, z - a * (w / 2 + pad) * s + b * (d / 2 + pad) * c])
}
const inRect = (o, px, pz, pad = 0) => {
  const { x, z, w, d, yaw } = frame(o),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const u = (px - x) * c - (pz - z) * s,
    v = (px - x) * s + (pz - z) * c
  return Math.abs(u) < w / 2 + pad && Math.abs(v) < d / 2 + pad
}
const segDist = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax,
    dz = bz - az,
    l = dx * dx + dz * dz
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l)) : 0
  return Math.hypot(px - ax - t * dx, pz - az - t * dz)
}
const crosses = (a, b, c, d) => {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0
}
// Distance from a street's centre line (segment q) to a building's footprint; 0 if the line crosses it.
function gap(q, o) {
  const poly = rect(o)
  if (inRect(o, q.x, q.z) || inRect(o, q.X, q.Z)) return 0
  let best = Infinity
  for (let i = 0; i < 4; i++) {
    const a = poly[i],
      b = poly[(i + 1) % 4]
    if (crosses(a, b, [q.x, q.z], [q.X, q.Z])) return 0
    best = Math.min(best, segDist(a[0], a[1], q.x, q.z, q.X, q.Z), segDist(q.x, q.z, a[0], a[1], b[0], b[1]), segDist(q.X, q.Z, a[0], a[1], b[0], b[1]))
  }
  return best
}
// A clash: the paved width (roadway, kerbs and footways) reaches into a footprint by more than `tol`.
export function clashes(tol = 0.25) {
  const out = []
  for (const o of buildings) {
    const { w, d } = frame(o),
      R = Math.hypot(w, d) / 2
    for (const v of viae)
      for (const q of v.segs) {
        if (segDist(o.x, o.z, q.x, q.z, q.X, q.Z) > R + v.half + 1) continue
        const g = gap(q, o)
        if (g < v.half - tol) {
          out.push({ kind: o.kind, x: o.x, z: o.z, via: v.key, into: +(v.half - g).toFixed(2) })
          break
        }
      }
  }
  return out
}

test('no street (roadway, kerbs or footways) runs through a building', () => {
  const found = clashes()
  known('paving-under-buildings', found.map((c) => `${c.via} ${c.kind}@${c.x},${c.z} ${c.into} m`))
})

test('no traffic lane runs through a building', () => {
  const net = network()
  const near = new Map()
  const cell = (x, z) => Math.floor(x / 32) * 65536 + Math.floor(z / 32)
  for (const o of buildings) {
    const { w, d } = frame(o),
      R = Math.hypot(w, d) / 2
    for (let a = Math.floor((o.x - R) / 32); a <= Math.floor((o.x + R) / 32); a++)
      for (let b = Math.floor((o.z - R) / 32); b <= Math.floor((o.z + R) / 32); b++) {
        const k = a * 65536 + b
        if (!near.has(k)) near.set(k, [])
        near.get(k).push(o)
      }
  }
  const bad = []
  for (const r of net.runs)
    for (let i = 0; i < r.xs.length; i++)
      for (const o of near.get(cell(r.xs[i], r.zs[i])) || [])
        if (inRect(o, r.xs[i], r.zs[i], -0.25)) {
          bad.push(r.via + ' ' + o.kind + '@' + o.x + ',' + o.z)
          break
        }
  known('lanes-in-outlines', [...new Set(bad)])
})

// Generic buildings: the houses, shops, inns, insulae and small temples of the infill.
const generic = objects.filter((o) => o.kind === 'house')
const plazas = [{ x: 0, z: 0, w: 40, d: 34 }, ...zones.filter((z) => !z.street).map((z) => ({ x: z.x, z: z.z, w: 16, d: 15 }))]
// Where the nearest street (its paved edge) or open square is, from a house's centre.
function nearestFront(o) {
  let best = null
  for (const v of viae)
    for (const q of v.segs) {
      const t = Math.max(0, Math.min(q.l, (o.x - q.x) * q.dx + (o.z - q.z) * q.dz))
      const px = q.x + q.dx * t,
        pz = q.z + q.dz * t
      const dist = Math.hypot(o.x - px, o.z - pz) - v.half
      if (!best || dist < best.dist) best = { dist, fx: px - o.x, fz: pz - o.z }
    }
  for (const p of plazas) {
    const px = Math.max(p.x - p.w / 2, Math.min(p.x + p.w / 2, o.x)),
      pz = Math.max(p.z - p.d / 2, Math.min(p.z + p.d / 2, o.z))
    const dist = Math.hypot(px - o.x, pz - o.z)
    if (dist > 0.01 && dist < best.dist) best = { dist, fx: px - o.x, fz: pz - o.z }
  }
  return best
}
// Angle between a house's door (its local +z face looks along (sin yaw, cos yaw)) and its nearest street.
const doorAngle = (o) => {
  const f = nearestFront(o),
    yaw = o.yaw || 0
  const dot = (Math.sin(yaw) * f.fx + Math.cos(yaw) * f.fz) / Math.hypot(f.fx, f.fz)
  return (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI
}
export function orientation() {
  const angles = generic.map(doorAngle)
  const south = generic.filter((o) => Math.cos(o.yaw || 0) > Math.cos(Math.PI / 4)).length
  return {
    houses: generic.length,
    facing: angles.filter((a) => a <= 35).length / generic.length,
    south: south / generic.length,
    yaws: new Set(generic.map((o) => Math.round(((o.yaw || 0) * 180) / Math.PI))).size,
  }
}

test('houses face their street: the door within 35 degrees of the nearest street for most of them', () => {
  const o = orientation()
  assert.ok(o.houses > 600, 'houses ' + o.houses)
  assert.ok(o.facing >= 0.85, 'facing their street: ' + (o.facing * 100).toFixed(1) + '%')
  // Most no longer face south, and the turns vary (not a few fixed headings).
  assert.ok(o.south < 0.4, 'facing south: ' + (o.south * 100).toFixed(1) + '%')
  assert.ok(o.yaws > 90, 'distinct headings ' + o.yaws)
})

test('landmarks keep their places and historical orientations; Aquila keeps his domus', smaller, () => {
  for (const m of monuments) {
    const o = objects.find((q) => q.kind === m.id)
    if (!o) continue
    if (o.landmark) {
      // The Tabularium's real building (22 Dec): landmarks.js places it, turned as the plan has it.
      assert.deepEqual([o.x, o.z], [o.landmark.x, o.landmark.z], m.id)
      assert.equal(o.yaw.toFixed(3), m.yaw.toFixed(3), m.id + ' yaw')
      continue
    }
    assert.equal(o.x, m.x, m.id)
    assert.equal(o.z, m.z, m.id)
    if (m.yaw !== undefined) assert.equal(o.yaw, m.yaw, m.id + ' yaw')
  }
  assert.equal(aquilaHouse.sign, 'DOMVS')
  assert.deepEqual([aquilaHouse.x, aquilaHouse.z, aquilaHouse.w, aquilaHouse.d], [-62, -131, 15, 8])
})

test('every shop door opens onto open ground', () => {
  for (const q of shops) {
    const yaw = q.yaw || 0
    // Two metres out from the middle of the doorway.
    const x = Math.round(q.x + Math.sin(yaw) * (q.d / 2 + 2)),
      z = Math.round(q.z + Math.cos(yaw) * (q.d / 2 + 2))
    assert.ok(walkable(x, z) || walkable(x + 1, z) || walkable(x - 1, z) || walkable(x, z + 1) || walkable(x, z - 1), q.sign + ' at ' + q.x + ',' + q.z)
  }
})

test('the clearings cover every quest place, compitum, shrine, course gate and shortcut end', smaller, async () => {
  await import('../quests/index.js')
  const { places } = await import('../src/game/registry.js')
  const P = await import('../src/player/pietas.js')
  const V = await import('../src/quests/vows.js')
  const L = await import('../src/arena/lemures-data.js')
  const C = await import('../src/player/courses.js')
  const S = await import('../src/map/shortcuts.js')
  const { clearings } = await import('../src/city/clearings.js')
  const points = [
    ...Object.values(places),
    ...P.crossroads,
    ...P.temples,
    ...V.arenaShrines,
    ...V.teachers,
    L.arena,
    L.gate,
    L.wake,
    ...Object.values(C.courses).flatMap((c) => [c.start, ...c.gates]),
    ...S.shortcuts.flatMap((c) => S.ends(c)),
  ].filter((p) => Number.isFinite(p.x) && Number.isFinite(p.z))
  for (const p of points)
    assert.ok(clearings.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 0.5), 'clearings.js lacks ' + (p.id || p.name) + ' at ' + p.x + ',' + p.z)
  // And no house stands on any of them.
  for (const p of points)
    for (const o of generic) assert.ok(!inRect(o, p.x, p.z, 1), (p.id || p.name) + ' is under a house at ' + o.x + ',' + o.z)
})

test('no two houses overlap', () => {
  const corner = (o) => rect(o)
  const depth = (a, b) => { // how far one reaches into the other, in metres
    let deep = Infinity
    for (const poly of [a, b])
      for (let i = 0; i < 4; i++) {
        const [px, pz] = poly[i],
          [qx, qz] = poly[(i + 1) % 4]
        const nx = -(qz - pz),
          nz = qx - px
        const pa = a.map(([x, z]) => x * nx + z * nz),
          pb = b.map(([x, z]) => x * nx + z * nz)
        const over = Math.min(Math.max(...pa) - Math.min(...pb), Math.max(...pb) - Math.min(...pa))
        if (over <= 1e-6) return 0
        deep = Math.min(deep, over / Math.hypot(nx, nz))
      }
    return deep
  }
  const HAIR = 0.12 // (metres: counted, not named)
  const bad = [], hairs = []
  for (let i = 0; i < buildings.length; i++)
    for (let j = i + 1; j < buildings.length; j++) {
      const a = buildings[i],
        b = buildings[j]
      if (a.kind !== 'house' && b.kind !== 'house') continue
      const ra = Math.hypot(frame(a).w, frame(a).d) / 2,
        rb = Math.hypot(frame(b).w, frame(b).d) / 2
      if (Math.hypot(a.x - b.x, a.z - b.z) > ra + rb) continue
      const deep = depth(corner(a), corner(b))
      if (deep) (deep < HAIR ? hairs : bad).push(a.kind + '@' + a.x + ',' + a.z + ' / ' + b.kind + '@' + b.x + ',' + b.z)
    }
  known('houses-overlap', bad)
  atMost('houses-touch', hairs.length)
})
