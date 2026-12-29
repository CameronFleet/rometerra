// The porticoes (living-walks.js, lend-walks.js): their people at work for a quarter of an hour, tools in their hands, nobody in the way.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { places, routines } = await import('../src/activities/living-walks.js'), { stations } = await import('../src/activities/lend-walks.js')
const { living } = await import('../src/activities/living.js'), { ROUTINES, createRoutines, handOf } = await import('../src/people/routines.js'), { walkable, nearest } = await import('../src/city/world.js')
const lot = (id) => living.find((l) => l.id === id), lots = Object.keys(places).map(lot)
const make = (l) => { const w = createRoutines(l.list, { ...l.ground(), reach: l.reach }); for (const q of w.people) q.size *= 0.93; return w }
const run = (w, secs, each, him, dt = 0.05) => { for (let t = 0; t < secs; t += dt) w.step(dt, { him }), each?.(t) }
const city = (l, u, v) => [l.x + u * Math.cos(l.yaw) + v * Math.sin(l.yaw), l.z + v * Math.cos(l.yaw) - u * Math.sin(l.yaw)]
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
const draw = (w) => { const out = []; const put = (kind, x, y, z, ...n) => { assert.ok([x, y, z, ...n].every((v) => v === undefined || Number.isFinite(v)), kind); out.push({ kind, x, y, z }) }; for (const q of w.people) w.poseOf(q); for (const q of w.people) w.hold(q, put); for (const g of w.groups) w.props(g, put); return out }

for (const l of lots) {
  test(l.id + ': everybody comes and has open ground', () => {
    const w = make(l)
    assert.equal(w.people.length, l.list.length); assert.equal(new Set(l.list.map((q) => q.id)).size, l.list.length)
    for (const q of w.places) { assert.ok(Object.hasOwn(ROUTINES, q.does), q.does); assert.ok(q.stays || walkable(...city(l, q.x, q.z).map(Math.round)), q.id + ' on closed ground'); for (const [x, z] of q.path || []) assert.ok(w.land.by(x, z), q.id + ' path ' + [x, z]) }
  })
  test(l.id + ': a quarter of an hour, nobody hops, sticks or walks through another', () => {
    const w = make(l), was = new Map(), stuck = new Map(); let hop = 0, worst = 0, close = 0, who = '', hopper = ''
    run(w, 900, () => {
      for (const q of w.people) {
        const o = w.poseOf(q), p = was.get(q), d = p && q.place.does !== 'sweep' ? Math.hypot(o.X - p[0], o.Z - p[1]) : 0; if (d > hop) (hop = d), (hopper = q.id); was.set(q, [o.X, o.Z])
        for (const k in o) assert.ok(Number.isFinite(o[k]), q.id + ' ' + k)
        const s = q.state === 'do' || q.speed ? 0 : (stuck.get(q) || 0) + 0.05; stuck.set(q, s); if (s > worst) (worst = s), (who = q.id)
      }
      for (const a of w.people) for (const b of w.people) if (a.i < b.i && Math.hypot(a.pose.X - b.pose.X, a.pose.Z - b.pose.Z) < 0.5) close++, (who = a.id + ' ' + b.id)
    })
    console.log(l.id, { hop: +hop.toFixed(3), hopper, worst: +worst.toFixed(1), close, who })
    assert.ok(hop < 0.2 && worst < 30 && !close, [hop, hopper, worst, close, who] + '')
  })
  test(l.id + ': no open ground is shut off (but the spots right among people at work; and Lucius walks through them anyway)', () => {
    const w = make(l), posts = w.people.filter((q) => q.place.stays).map((q) => city(l, q.x, q.z)), R = Math.ceil(l.reach + 6), s = stations.find((q) => q.lot === l.id)
    const free = (x, z) => Math.abs(x - l.x) <= R && Math.abs(z - l.z) <= R && walkable(x, z), clear = (x, z) => free(x, z) && !posts.some(([a, b]) => Math.hypot(a - x, b - z) < 0.6), [gx, gz] = city(l, s.u, s.v), gate = nearest({ x: gx, z: gz })
    const fill = (ok) => { const list = [[gate.x, gate.z]], met = new Set([list[0] + '']); for (const [x, z] of list) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + a, z + b]; if (ok(...n) && !met.has(n + '')) met.add(n + ''), list.push(n) } return met }
    const before = fill(free), after = fill(clear)
    assert.ok(before.size > 200); assert.deepEqual([...before].filter((k) => !after.has(k) && clear(...k.split(',').map(Number)) && !posts.some(([x, z]) => Math.hypot(x - k.split(',')[0], z - k.split(',')[1]) < 1.6)), [])
  })
  test(l.id + ': what they hold can be drawn, and never too much of one kind', () => { const w = make(l); run(w, 200, () => { const n = {}; for (const d of draw(w)) n[d.kind] = (n[d.kind] || 0) + 1; for (const [k, v] of Object.entries(n)) assert.ok(v < 40, k + ' ' + v) }, null, 0.5) })
}

test('Salt: both hands on the shovel, its edge in the heap and over the sack', { skip: !places.southporticus }, () => {
  const w = make(lot('southporticus')), q = w.people.find((q) => q.place.does === 'shovel'); let off = 0, low = 9, over = 9
  run(w, 60, () => {
    const o = w.poseOf(q), { a, b } = routines.shovel.rod(q, o), u = routines.shovel.aim(q), [dig, sack] = q.place.on
    off = Math.max(off, far(handOf(o, 1, q.size), a)); low = Math.min(low, far(b, { x: dig[0], y: dig[1], z: dig[2] })); if (u.tip > 0.9) over = Math.min(over, Math.hypot(b.x - sack[0], b.z - sack[2]))
  })
  console.log({ off, low, over }); assert.ok(off < 0.12 && low < 0.3 && over < 0.3, [off, low, over] + '')
})
test('Livia: what is cut stays cut while Lucius is near, and the vine is whole when he has gone', { skip: !places.liviawalk }, () => {
  const w = make(lot('liviawalk')), g = w.groups.find((g) => g.does === 'prune' && g.places[0].along), n = g.places[0].on.length
  run(w, 12, null, { x: -42, z: -9 }); assert.ok(g.cut >= 2 && g.cut <= 3)
  run(w, 60, null, { x: -42, z: -9 }); assert.equal(g.cut, n)
  assert.equal(draw(w).filter((d) => d.kind === 'spur').length, n + w.groups.find((o) => o.does === 'prune' && !o.places[0].along).cut)
  run(w, 40, null, { x: 44, z: 9 }); assert.ok(g.cut < n)
})
test('Octavius: the cloth on the bronze, the other hand on the ladder; the brush at the picture', { skip: !places.octavius }, () => {
  const w = make(lot('octavius')); let off = 0, hold = 0, brush = 9
  run(w, 40, () => { for (const q of w.people) { const o = w.poseOf(q); if (q.place.does === 'polish') { const [x, y, z] = q.place.on[0]; if ((q.t + q.seed) % 9 < 6) off = Math.max(off, far(handOf(o, 1, q.size), { x, y, z })); hold = Math.max(hold, far(handOf(o, -1, q.size), { x: x + 0.05, y: 4.72, z: 6.75 })) } if (q.place.does === 'paint') { const h = handOf(o, 1, q.size); brush = Math.min(brush, h.x + 43.33) } } })
  console.log({ off, hold, brush }); assert.ok(off < 0.4 && hold < 0.15 && brush < 0.5 && brush > 0.1, [off, hold, brush] + '')
})
test('Philippus: they clap when the player ends; the wig is always in a hand or on a head', { skip: !places.philippus }, () => {
  const w = make(lot('philippus')), g = w.groups.find((g) => g.does === 'strum'), h = w.groups.find((g) => g.does === 'wig'), [seller, buyer] = h.members; let jump = 0, was = null, worst = 0
  assert.equal(w.places.filter((q) => q.show === g).length, 4)
  run(w, 60, () => { const p = draw(w).find((d) => d.kind === 'wig'); if (was && far(p, was) > jump) (jump = far(p, was)), (worst = +(h.t % 19).toFixed(2)); was = p; assert.ok(Math.min(Math.hypot(p.x - seller.x, p.z - seller.z), Math.hypot(p.x - buyer.x, p.z - buyer.z)) < 1.1) })
  console.log({ jump, worst }); assert.ok(jump < 0.3, jump + ' at ' + worst)
})
test('Minucius: every citizen gets his sack and brings it to the cart, in turn, and no sack jumps', { skip: !places.minucia }, () => {
  const w = make(lot('minucia')), g = w.groups.find((g) => g.does === 'dole'), got = new Set(); let close = 9, jump = 0, was = [], when = ''
  run(w, 240, () => {
    for (const m of g.ring || []) { if (m.at === 'cart') got.add(m.id); for (const n of g.ring) if (n !== m) close = Math.min(close, Math.hypot(m.x - n.x, m.z - n.z)) }
    const now = draw(w).filter((d) => d.kind === 'sack'); for (const s of now) { const d = Math.min(9, ...was.map((p) => far(p, s))); if (was.length === now.length && d > jump) (jump = d), (when = JSON.stringify(g.ring.map((m) => [m.at, +m.v.toFixed(1)]))) } was = now
  })
  console.log({ close, jump, when, got: got.size }); assert.ok(got.size === 5 && close > 0.6 && jump < 0.9, [got.size, close, jump, when] + '')
})
test('Livia’s vine is bare in January: every leaf and grape goes, stems, trellis and gable stay', async () => {
  const { plan } = await import('../models/kit-porticoes-far.js'), near = (await import('../models/kit-porticoes-near.js')).take(), { room } = await import('../src/buildings/town-mesh.js'), { bare } = await import('../src/buildings/shop-yards.js')
  const kit = room(plan); kit.fill('mid', near.mid); kit.fill('near', near.near)
  const left = (id, v, only = () => true) => { const [a, n] = kit.models[id][v]; let k = 0; for (let i = a; i < a + n; i += 3) if (kit.index[i] !== kit.index[i + 1] && only(kit.index[i] * 4)) k++; return k }
  const green = (o) => kit.tint[o + 1] > kit.tint[o] + 6 && kit.tint[o + 1] > kit.tint[o + 2] + 12, was = left('port-vine', 'near'), gate = left('port-livia-gate', 'near')
  assert.ok(left('port-vine', 'near', green) > 100)
  const n = bare(kit, ['far', 'mid', 'near'])
  for (const id of ['port-vine', 'port-livia-gate']) for (const v of ['mid', 'near']) assert.equal(left(id, v, green), 0, id + v)
  assert.ok(left('port-vine', 'near') >= 40 && left('port-livia-gate', 'near') > gate / 3, `${n}: ${was} -> ${left('port-vine', 'near')}, ${gate} -> ${left('port-livia-gate', 'near')}`)
  console.log(n, was, left('port-vine', 'near'), gate, left('port-livia-gate', 'near'))
})
