// The big pines and the cypresses of the bigger city (big-trees.js): none stands where somebody walks, drives, meets or saves,
// on a lot kept for a garden, in water, or in what Cicero sees from his terrace; and it is the same city every time.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { publicFiles } from '../files.js'
if (process.env.BIG_CITY) {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
  globalThis.location = { search: '?stream=1', href: 'http://x/?stream=1' }
  const T = await import('three'), art = await import('../art.js'), { planted } = await import('../src/terrain/plants.js'), seen = []
  planted.push = (...a) => (seen.push(...a), Array.prototype.push.apply(planted, a))
  art.city(new T.Scene())
  delete planted.push
  const { RESERVED, PLOTS, TO_GATES, FRONTS, inFront, beforeFight, FIGHTS, bigTrees } = await import('../src/terrain/big-trees.js'), { PLAN } = await import('../src/city/city-plan.js'), { viae } = await import('../src/map/viae.js')
  const { sites, streetLines, shops, opens, walkable } = await import('../src/city/world.js'), { water, onFlags, elevation, decks, bounds, aqueducts } = await import('../src/map/geography.js'), { stairs } = await import('../src/terrain/stairs.js')
  const { listPlaces } = await import('../tools/check-places.mjs'), { toLocal } = await import('../src/city/streetplan.js'), { spots, greatAt, greats, without } = await import('../src/landmarks/great.js'), { small } = await import('../src/terrain/small-gardens.js')
  const { courses } = await import('../src/player/courses.js'), { paths } = await import('../src/buildings/yards.js'), { hides } = await import('../src/buildings/hill-kit.js')
  const open = () => { let n = 0; for (let x = Math.ceil(bounds[0]); x < bounds[1]; x += 2) for (let z = Math.ceil(bounds[2]); z < bounds[3]; z += 2) if (walkable(x, z)) n++; return n }, ground = open()
  // (Its own trees: the pines, big now, and the cypresses it adds, come after all that the makers planted.)
  planted.length = 0
  const own = []
  for (const g = bigTrees(); ; ) { const q = g.next(); if (q.done) { own.push(...q.value); break } }
  const again = [], g = (planted.length = 0, bigTrees()); for (;;) { const q = g.next(); if (q.done) { again.push(...q.value); break } }
  // (What the gardens plant on their own lots belongs there, and is tested with them; here only that none of it stands in the arches of an aqueduct.)
  const spot = (x, z) => x.toFixed(2) + ',' + z.toFixed(2), gardens = [...greats.filter((o) => o.kit), ...small].flatMap((o) => o.laid.plants.map((p) => ({ k: p.k, ...without(o, p.x, p.z) }))), theirs = new Set(gardens.map((p) => spot(p.x, p.z)))
  const { script } = await import('../stories/horse/street.js'), bout = script.beats.find((b) => b.steps.includes('spar')).room
  if (FIGHTS[0][0] !== bout.x || FIGHTS[0][1] !== bout.z) throw Error('the bout with the optio has moved: FIGHTS in big-trees.js')
  const trees = seen.filter((p) => /^pine[AB]$/.test(p.k) && !theirs.has(spot(p.x, p.z))).map((p) => ['', p.k, p.x, p.z]).concat(own.filter((q) => /^cypress/.test(q[1]))), bad = []
  const line = (x, z, [a, b], [c, d]) => { if (x < Math.min(a, c) - 30 || x > Math.max(a, c) + 30 || z < Math.min(b, d) - 30 || z > Math.max(b, d) + 30) return 99; const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t) }
  const places = [...listPlaces().map((p) => [p.key, p.x, p.z]), ...Object.values(sites).map((p) => [p.id || p.name, p.x, p.z]), ...spots.map((p) => ['spot', p.x, p.z]), ...PLAN.clearings.map(([x, z]) => ['clearing', x, z])]
  const laps = Object.values(courses).flatMap((c) => [c.start, ...c.gates].map((q, i, l) => [q, l[(i + 1) % l.length]]))
  for (const [, k, x, z] of trees) {
    const no = (why) => bad.push([why, k, Math.round(x), Math.round(z)].join(' '))
    for (const v of viae) for (const s of v.drawn) if (line(x, z, [s.x, s.z], [s.X, s.Z]) < v.half + 0.5) { no('street ' + v.key); break }
    for (const o of stairs) for (const q of o.segs) if (line(x, z, [q.x, q.z], [q.x + q.dx * q.l, q.z + q.dz * q.l]) < o.half + 2) no('stair')
    if (hides(x, z, elevation(x, z) + (k === 'pineA' ? 13.4 : k === 'pineB' ? 11.8 : 6), /^pine/.test(k) ? 4.9 : 1)) no('hides him on a stair')
    for (const [name, a, b] of places) if (Math.hypot(x - a, z - b) < 2.5) no('place ' + name)
    for (const [a, b] of paths) if (line(x, z, a, b) < 1.2) no('footpath')
    for (const q of [...PLAN.plots, ...shops]) { const w = q.w ?? q.width, d = q.d ?? q.depth; if (Math.abs(q.x - x) > 30 || Math.abs(q.z - z) > 30) continue; const [u, v] = toLocal({ ...q, w, d, yaw: q.yaw || 0 }, x, z); if (Math.abs(u) < w / 2 + 0.3 && Math.abs(v) < d / 2 + 0.3) no('house'); if (Math.abs(u) < 1.8 && v > 0 && v < d / 2 + 3) no('door'); if (opens(q) && Math.abs(u) < w / 2 && v > 0 && v < d / 2 + 7) no('shop front') }
    for (const o of PLAN.landmarks) if (o.kind !== 'terrace') { const [u, v] = toLocal(o, x, z), more = RESERVED.includes(o.id) ? 3 : 0; if (Math.abs(u) < o.w / 2 + more && Math.abs(v) < o.d / 2 + more) no('lot ' + o.id) }
    for (const o of PLOTS) { const [u, v] = toLocal(o, x, z); if (Math.abs(u) < o.w / 2 + 1.5 && Math.abs(v) < o.d / 2 + 1.5) no('garden plot') }
    for (const q of water) if (line(x, z, [q.x, q.z], [q.X, q.Z]) < 18) { no('water'); break }
    for (const q of decks) if (line(x, z, [q.x - (q.dx * q.length) / 2, q.z - (q.dz * q.length) / 2], [q.x + (q.dx * q.length) / 2, q.z + (q.dz * q.length) / 2]) < 5) no('bridge')
    for (const l of aqueducts) for (let i = 1; i < l.length; i++) if (line(x, z, l[i - 1], l[i]) < 6) no('aqueduct')
    if (onFlags(x, z, 2)) no('the Forum’s flags')
    if (beforeFight(x, z)) no('before a fight')
    if (greatAt(x, z)) no('great building')
    for (const l of TO_GATES) for (let i = 1; i < l.length; i++) if (line(x, z, l[i - 1], l[i]) < 2.4) no('garden path')
    for (const [a, b] of laps) if (line(x, z, [a.x, a.z], [b.x, b.z]) < 1.2) no('course')
    // From the terrace to any part of the Forum, and on behind it.
    for (let i = 0; i <= 20; i++) { const X = -110 + (i % 7) * 32, Z = -100 + Math.floor(i / 7) * 60, a = X - 116, b = Z - 156, l = Math.hypot(a, b); if (line(x, z, [116, 156], [116 + (a / l) * 440, 156 + (b / l) * 440]) < 5) { no('before Cicero'); break } }
  }
  // (Arches stand on the Claudia and the Antoniniana only, see kit-bridges.js; the others run under the ground.)
  for (const p of gardens) if (/^(pine|cypress|olive|holm|plane)/.test(p.k)) for (const l of aqueducts.slice(3, 5)) for (let i = 1; i < l.length; i++) if (line(p.x, p.z, l[i - 1], l[i]) < 6) bad.push(['a garden’s tree in the arches', p.k, Math.round(p.x), Math.round(p.z)].join(' '))
  const fronts = PLAN.landmarks.filter((o) => FRONTS.includes(o.id))
  for (const p of seen) if (/^(pine|cypress|olive|holm|plane|fig|pomegranate|laurel)/.test(p.k)) for (const o of fronts) if (inFront(o, p.x, p.z)) bad.push(['before the workshop', o.id, p.k, Math.round(p.x), Math.round(p.z)].join(' '))
  const by = {}; for (const [, k] of trees) by[k] = (by[k] || 0) + 1
  console.log('FOUND ' + JSON.stringify({ bad, by, gardens: gardens.length, left: seen.filter((p) => theirs.has(spot(p.x, p.z))).length, rows: own.filter((q) => q[0] === 'road').length, same: JSON.stringify(own) === JSON.stringify(again), places: places.length, streets: !!streetLines, shutOff: ground - open() }))
  process.exit(0)
}
test('no big tree stands in a way, at a place, on a kept lot, in water or in Cicero’s view', () => {
  const out = execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ROME_MAP: '2', BIG_CITY: '1', NODE_TEST_CONTEXT: '' }, maxBuffer: 1e8 }).toString()
  const { bad, by, gardens, left, rows, same, places, shutOff } = JSON.parse(out.match(/FOUND (.*)/)[1])
  assert.ok(places > 150)
  assert.deepEqual(bad, [])
  assert.ok(left >= gardens, 'every plant of the gardens is known by its spot: ' + left + ' of ' + gardens)
  assert.equal(shutOff, 0, 'he walks wherever he did, and an old save stays where it is')
  assert.ok(same, 'the same trees every time')
  assert.ok(by.pineA > 600 && by.pineB > 100 && rows > 400, JSON.stringify(by))
})
test('it is sent to the page, and draws nothing new', async () => {
  assert.ok(publicFiles.has('big-trees.js'))
  const { plan } = await import('../models/hills-far.js')
  for (const [, k] of readFileSync(new URL('../src/terrain/big-trees.js', import.meta.url), 'utf8').matchAll(/\b((?:pine|cypress)(?:A|B|Slim))\b/g)) assert.ok(plan[k], k)
})
test('a crown close to the lens melts, comes back later than it went, and is whole again after a jump', async () => {
  const { calm } = await import('../src/buildings/hill-view.js')
  const pine = () => ({ x: 0, z: 0, faded: false, entry: {}, solo: [{ material: { opacity: 1 } }], big: { low: 10, top: 13, wide: 5 } }), at = (x, y = 11) => ({ x, y, z: 0 })
  // As view.js does it: what is asked for fades in a sixth of a second to 0.3.
  const run = (o, eye, n, dt = 1 / 60) => { const left = []; for (let i = 0; i < n; i++) { calm(o, eye, dt); const k = o.entry.sight?.on ? 0.3 : 1; if (o.entry.sight && !o.close) o.entry.sight.on = false; const g = o.entry.ghost ?? 1; o.entry.ghost = g + Math.sign(k - g) * Math.min(Math.abs(k - g), dt * 4.5); o.faded = o.entry.ghost < 0.999; left.push(o.left) } return left }
  const o = pine(), left = run(o, at(10), 40)
  assert.ok(left.every((v, i) => !i || v <= left[i - 1] + 1e-9), 'it only goes'), assert.ok(left[9] > 0.4 && left[27] < 0.05, 'in about a third of a second: ' + left[9] + ' ' + left[27]), assert.ok(o.hidden)
  run(o, at(15), 30), assert.ok(o.faded && o.left < 0.03, 'two metres past the edge it is still gone')
  run(o, at(18), 60), assert.ok(!o.faded && !o.hidden, 'farther off it is back')
  for (const eye of [at(20), at(5, 1.8), at(5, 40)]) { const q = pine(); run(q, eye, 30); assert.ok(!q.faded && !q.hidden, 'left alone: ' + JSON.stringify(eye)) }
  const far = pine(); run(far, at(10), 40), calm(far, at(100), 1 / 60)
  assert.ok(!far.faded && !far.hidden && far.entry.ghost === 1, 'after a jump')
})
