// The workshops: their yards are open ground, the still figures are out of the baked pieces, and their people work a quarter of an hour.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const IDS = ['eastpress', 'northviminal', 'westkiln', 'eastkilns', 'westdyers', 'eastshields', 'westferry', 'eastrelay', 'eastgranary']
const living = (await import('../src/activities/living.js')).living.filter((l) => IDS.includes(l.id)), { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js')
const { walkable, route, atWorkshop } = await import('../src/city/world.js'), { yards, carve, MILL } = await import('../src/buildings/shop-yards.js')
const make = (l) => { const w = createRoutines(l.list, { ...l.ground(), reach: l.reach }); for (const q of w.people) q.size *= 0.93; return w }
const run = (w, secs, each, about, dt = 1 / 20) => { for (let t = 0; t < secs; t += dt) w.step(dt, about?.(t)), each?.(t) }
const lot = (id) => living.find((l) => l.id === id), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

test('the still figures and the moving parts are taken out of the pieces, and little else', async () => {
  const { plan } = await import('../models/kit-farms-far.js'), near = (await import('../models/kit-farms-near.js')).take(), { room } = await import('../src/buildings/town-mesh.js')
  const kit = room(plan)
  kit.fill('mid', near.mid); kit.fill('near', near.near)
  const gone = carve(kit)
  assert.equal(Object.keys(gone).length, 20)
  // (the figures of the dyers' and the shield maker's yards are made of fewer triangles)
  for (const [k, n] of Object.entries(gone)) { const old = /^farm-(presses|fullery|pottery|twins) /.test(k); assert.ok(k.endsWith('mid') ? n >= (old ? 28 : 15) && n < 220 : n > (old ? 100 : 85) && n < 450, k + ' ' + n) }
})
test('every yard is one piece of open ground and can be walked to from the Forum', () => {
  for (const [id, open] of Object.entries(yards)) {
    const l = lot(id), cells = []
    for (let u = -14; u <= 14; u++) for (let v = -11; v <= 11; v++) if (open(u, v)) cells.push([u, v])
    assert.ok(cells.length > 25, id)
    for (const [u, v] of cells) assert.ok(walkable(l.x + u, l.z + v), `${id} ${u},${v} is closed`)
    const met = new Set([cells[0] + '']), list = [cells[0]]
    for (const [u, v] of list) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [u + a, v + b]; if (Math.abs(n[0]) < 16 && Math.abs(n[1]) < 13 && walkable(l.x + n[0], l.z + n[1]) && !met.has(n + '')) met.add(n + ''), list.push(n) }
    for (const c of cells) assert.ok(met.has(c + ''), `${id} ${c} is cut off`)
    for (const [u, v] of cells) assert.ok(atWorkshop(l.x + u, l.z + v), id)
    assert.ok(!atWorkshop(l.x, l.z + 12), id)
    assert.ok(route({ x: 0, z: 0 }, { x: l.x + cells[0][0], z: l.z + cells[0][1] }), id)
  }
})
for (const l of living) test('a quarter of an hour: ' + l.id, () => {
  const w = make(l), was = new Map(), wait = new Map(), ids = new Set(l.list.map((q) => q.id))
  let hop = 0, worst = 0, who = ''
  assert.equal(w.people.length, l.list.length); assert.equal(ids.size, l.list.length)
  for (const q of w.places) { for (const [x, z] of q.path || []) assert.ok(w.land.by(x, z), q.id + ' path ' + [x, z]); if (!q.stays) assert.ok(walkable(Math.round(l.x + q.x), Math.round(l.z + q.z)), q.id + ' on closed ground') }
  run(w, 900, () => { for (const q of w.people) {
    const p = was.get(q), o = w.poseOf(q)
    if (p) hop = Math.max(hop, Math.hypot(q.x - p[0], q.z - p[1])); was.set(q, [q.x, q.z])
    for (const k in o) assert.ok(Number.isFinite(o[k]), q.id + ' ' + k)
    const s = q.state === 'do' || q.speed ? 0 : (wait.get(q) || 0) + 1 / 20; wait.set(q, s); if (s > worst) (worst = s), (who = q.id + ' ' + q.state)
  } })
  assert.ok(hop < 0.35, 'a hop of ' + hop); assert.ok(worst < 30, who + ' ' + worst)
  for (const g of w.groups) w.props(g, (k, ...n) => assert.ok(n.every(Number.isFinite), k))
  for (const q of w.people) w.hold(q, (k, ...n) => assert.ok(n.every((v) => v === undefined || Number.isFinite(v)), k))
})
test('no street event is set up in a yard', async () => {
  const { eventSpot } = await import('../src/city/civic.js')
  for (const [id, open] of Object.entries(yards)) for (let u = -14; u <= 14; u++) for (let v = -11; v <= 11; v++) if (open(u, v)) assert.ok(!eventSpot({ x: lot(id).x + u, z: lot(id).z + v }), id + ' ' + [u, v])
})
test('the mill: hands on the bar, and Lucius takes an end and gives it back', () => {
  const w = make(lot('eastpress')), g = w.groups.find((g) => g.does === 'mill')
  let far = 0
  const hands = () => { for (const [k, q] of g.members.entries()) { if (g.off[k] > 0) continue; const o = w.poseOf(q), a = g.a + k * Math.PI; for (const [s, r] of [[1, 2.4], [-1, 1.86]]) far = Math.max(far, dist(handOf(o, s, q.size), { x: MILL.x + r * Math.sin(a), y: 1.34, z: MILL.z + r * Math.cos(a) })) } }
  run(w, 60, hands)
  assert.ok(far < 0.16, 'a hand off the bar: ' + far)
  for (let turn = 0; turn < 6; turn++) {
    const me = g.R.join(g, turn)
    let t = 0
    run(w, 6, () => { if (!me.free) t += 0.05 })
    assert.ok(t < 4, 'he waits for his place: ' + t)
    assert.ok(g.v < 0.03, 'it turns while he takes hold')
    me.on = true
    const a = g.a; run(w, 5); assert.ok(Math.abs(g.a - a) > 0.8, 'it does not turn')
    g.R.quit(g); let most = 0
    run(w, 25, (s) => { if (g.off[me.k] > 0) most = s; if (g.off[me.k] <= 0) hands() })
    assert.ok(most < 14, 'he never comes back: ' + most); assert.ok(g.v > 0.3)
  }
  assert.ok(far < 0.16, 'a hand off the bar afterwards: ' + far)
})
