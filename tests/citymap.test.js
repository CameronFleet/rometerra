// Round 13: the full-screen city map's pure parts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
const round = (s) => restore(JSON.stringify(s), null)
import {
  lodTier,
  tierZoom,
  placeLabels,
  filterCounts,
  filters,
  catalogue,
  clampView,
  fitScale,
  cityBox,
  inertiaStep,
  aggressive,
  isNight,
  matches,
  shown,
  mapExtras,
  presets,
} from '../src/map/map.js'
import { zones } from '../src/city/world.js'

test('level of detail: landmarks and quests first, people at mid zoom, stalls and minor sites close up', () => {
  assert.equal(lodTier(1), 0)
  assert.equal(lodTier(1.59), 0)
  assert.equal(lodTier(1.6), 1)
  assert.equal(lodTier(3.19), 1)
  assert.equal(lodTier(3.2), 2)
  assert.equal(lodTier(12), 2)
  // "Zoom to it" ratios land inside each tier.
  tierZoom.forEach((r, t) => assert.ok(lodTier(r * 1.15) >= t))
  const list = catalogue({ state: fresh(), goal: 'flavia' })
  const on = new Set(filters.map((f) => f.key))
  const far = shown(list, on, lodTier(1)),
    near = shown(list, on, lodTier(4))
  assert.ok(far.length < near.length / 3, far.length + ' vs ' + near.length)
  assert.ok(far.every((e) => e.tier === 0))
  assert.ok(far.some((e) => e.key === 'goal') && far.some((e) => e.f === 'rival'))
  assert.ok(!far.some((e) => e.kind === 'shop') && near.some((e) => e.kind === 'shop'))
  // A selected entry is always drawn, even if filtered out or too small.
  const stall = list.find((e) => e.kind === 'shop')
  assert.ok(shown(list, new Set(), 0, stall).includes(stall))
})

test('label collision: greedy by priority, falls back to other sides, respects obstacles and bounds', () => {
  const box = (x, y) => ({ x, y, w: 40, h: 10 })
  const out = placeLabels(
    [
      { pri: 5, boxes: [box(0, 0)] },
      { pri: 1, boxes: [box(10, 2)] },
      { pri: 3, boxes: [box(20, 5), box(100, 100)] },
    ],
    [],
  )
  assert.equal(out[0], null, 'low priority loses the overlap')
  assert.deepEqual(out[1], box(10, 2))
  assert.deepEqual(out[2], box(100, 100), 'second candidate used')
  const blocked = placeLabels([{ pri: 0, boxes: [box(0, 0)] }], [{ x: 5, y: 5, w: 2, h: 2 }])
  assert.equal(blocked[0], null, 'obstacles block labels')
  const off = placeLabels([{ pri: 0, boxes: [box(-5, 0), box(5, 0)] }], [], { x: 0, y: 0, w: 100, h: 100 })
  assert.deepEqual(off[0], box(5, 0), 'off-screen candidate skipped')
  // Touching edges do not count as overlap.
  const edge = placeLabels([{ pri: 0, boxes: [box(0, 0)] }, { pri: 1, boxes: [box(40, 0)] }])
  assert.ok(edge[0] && edge[1])
})

test('filter counts cover every catalogue entry and the optional filters only count real data', () => {
  const s = fresh()
  const list = catalogue({ state: s, goal: 'flavia' })
  const counts = filterCounts(list)
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), list.length)
  assert.equal(counts.rival, zones.length)
  assert.equal(counts.region, 14)
  assert.ok(counts.gate >= 16 + 14, 'road arches and Servian gates ' + counts.gate)
  assert.ok(counts.quest >= 3 && counts.errand >= 15 && counts.landmark > 100 && counts.trade > 300 && counts.minor > 100)
  assert.equal(counts.player, 0)
  assert.equal(counts.boss, 0)
  // Other players and the extras hook.
  mapExtras.push({ type: 'boss', name: 'The Ludus champion', x: 446, z: 321 })
  try {
    const more = filterCounts(catalogue({ state: s, others: [{ x: 1, z: 2 }, { x: 3, z: 4, name: 'Gaia' }] }))
    assert.equal(more.player, 2)
    assert.equal(more.boss, 1)
  } finally {
    mapExtras.length = 0
  }
  // Unique keys, finite positions and a walk action for everything.
  assert.equal(new Set(list.map((e) => e.key)).size, list.length)
  assert.ok(list.every((e) => Number.isFinite(e.x) && Number.isFinite(e.z) && e.act))
  // The old tabs still name filter presets.
  for (const k of ['Places', 'People', 'Trade', 'Supplies', 'Voices', 'Rivals', 'Regions', 'Gates', 'Index'])
    assert.ok(presets[k].every((f) => filters.some((q) => q.key === f)), k)
  // Search folds accents and case.
  assert.ok(matches({ name: 'Amphitheatrum Flavium' }, 'flavium'))
  assert.ok(matches({ name: 'Café' }, 'CAFE'))
  assert.ok(!matches({ name: 'Curia' }, 'baths'))
})

test('aggressive zones: the wild roads always, the Subura only at night, flags win', () => {
  const by = (n) => zones.find((z) => z.name === n)
  const noon = new Date('2026-12-19T11:00:00Z'),
    night = new Date('2026-12-19T22:30:00Z')
  assert.equal(isNight(noon), false)
  assert.equal(isNight(night), true)
  for (const n of ['North road', 'Esquiline road', 'Janiculum pass', 'Appian tombs', 'Praetorian drill', 'Aurelian frontier'])
    assert.equal(aggressive(by(n), noon), true, n)
  assert.equal(aggressive(by('Subura'), noon), false)
  assert.equal(aggressive(by('Subura'), night), true)
  assert.equal(aggressive(by('Salt quay'), night), false)
  assert.equal(aggressive({ ...by('Salt quay'), hostile: true }), true)
  assert.equal(aggressive({ ...by('North road'), aggressive: false }), false)
})

test('bounds clamping keeps the city on screen at every zoom', () => {
  const w = 780,
    h = 1600,
    fit = fitScale(w, h)
  const cx = (cityBox[0] + cityBox[1]) / 2
  // Way off to the east: pulled back so the city edge is at most mid-screen.
  const far = clampView({ x: 99999, z: 0, scale: fit * 4 }, w, h)
  assert.ok(far.x <= cityBox[1] + 1, far.x)
  assert.ok(far.x - w / 2 / far.scale < cityBox[1], 'part of the city still visible')
  const west = clampView({ x: -99999, z: -99999, scale: fit * 4 }, w, h)
  assert.ok(west.x >= cityBox[0] - 1 && west.z >= cityBox[2] - 1)
  // Zoom limits.
  assert.ok(clampView({ x: 0, z: 0, scale: 1e-6 }, w, h).scale >= fit * 0.8 - 1e-9)
  assert.ok(clampView({ x: 0, z: 0, scale: 1e6 }, w, h).scale <= fit * 14 + 1e-9)
  // Zoomed right out and dragged far away: most of the view is still city.
  for (const [x, z] of [[99999, 0], [-99999, 99999], [0, -99999]]) {
    const v = clampView({ x, z, scale: fit * 0.8 }, w, h)
    const hx = w / 2 / v.scale
    const overlap = Math.min(v.x + hx, cityBox[1]) - Math.max(v.x - hx, cityBox[0])
    assert.ok(overlap > Math.min(hx, (cityBox[1] - cityBox[0]) / 2), 'overlap ' + overlap)
  }
  // Tiny window: the city is wider than the view, centre locked near the middle.
  const tiny = clampView({ x: 99999, z: 0, scale: 0.001 }, 10, 10, { min: 0.001 })
  assert.ok(Math.abs(tiny.x - cx) < 1, String(tiny.x))
  // Inside the city nothing moves.
  const ok = clampView({ x: 10, z: -20, scale: fit * 3 }, w, h)
  assert.deepEqual([ok.x, ok.z, ok.scale], [10, -20, fit * 3])
})

test('inertia decays smoothly and stops', () => {
  let v = { vx: 2, vy: -1 },
    travelled = 0,
    frames = 0,
    last = Infinity
  for (; frames < 500; frames++) {
    const g = inertiaStep(v.vx, v.vy, 16)
    const speed = Math.hypot(g.vx, g.vy)
    assert.ok(speed < last)
    last = speed
    travelled += Math.hypot(g.dx, g.dy)
    v = g
    if (g.done) break
  }
  assert.ok(frames > 20 && frames < 200, 'stops in a sensible time: ' + frames)
  // Total glide ≈ v0 × tau.
  assert.ok(Math.abs(travelled / (Math.hypot(2, 1) * 325) - 1) < 0.03, String(travelled))
  // Frame-rate independent: two 8 ms steps = one 16 ms step.
  const a = inertiaStep(1, 0, 16),
    b1 = inertiaStep(1, 0, 8),
    b2 = inertiaStep(b1.vx, 0, 8)
  assert.ok(Math.abs(a.vx - b2.vx) < 1e-12 && Math.abs(a.dx - (b1.dx + b2.dx)) < 1e-9)
})

test('old saves still load their minimap zoom', () => {
  assert.equal(round({ ...fresh(), mapZoom: 1.5 }).mapZoom, 1.5)
  assert.equal(round({ ...fresh(), mapZoom: 99 }).mapZoom, undefined)
  assert.equal(round({ ...fresh() }).mapZoom, undefined)
})
