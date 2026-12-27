// The gate on the way home (home-gate.js): shut for everybody, and open for Lucius alone while there is a way home in it.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const G = await import('../home-gate.js')
const { walkable, nearest, route, atWorkshop, nearStreet, sites, seal } = await import('../world.js')
const { journey } = await import('../roads.js')
const { step } = await import('../desktop.js')
const { wayfinder } = await import('../way.js')
const { yards } = await import('../yards.js')
const { PLAN } = await import('../city-plan.js')
const { viae } = await import('../viae.js')
const { savedAt } = await import('../presence.js')
const { without, within, homeGate, D, FAR, WIDE } = G
const at = (u, v) => { const p = without(u, v); return { x: Math.round(p.x), z: Math.round(p.z) } }
const free = (p) => walkable(Math.round(p.x), Math.round(p.z))
const run = (p, dir, d, n) => { for (let i = 0; i < n; i++) p = G.throughGate(p, walkable, (open) => step(p, dir, d, open)) || p; return p }
const dirOf = (u, v) => { const a = without(0, 0), b = without(u, v), l = Math.hypot(b.x - a.x, b.z - a.z); return { x: (b.x - a.x) / l, z: (b.z - a.z) / l } }
const crosses = (way) => way.some((b, i) => { if (!i) return false; const [u, v] = within(way[i - 1].x, way[i - 1].z), [a, c] = within(b.x, b.z); return v * c <= 0 && Math.abs(u + ((a - u) * v) / (v - c || 1)) < 11 })
const calm = (f) => () => { try { f() } finally { G.setOpen(false) } }

test('its place and its opening are as agreed', () => {
  assert.deepEqual([homeGate.x, homeGate.z, homeGate.yaw], [-68, -163, 5.672])
  assert.deepEqual([D.r * 2, D.spring, D.spring + D.rise, D.z0, D.z1], [11, 2.9, 6.9, -1.5, 1.5])
})
test('the wall is closed from the Porta Fontinalis to the forum, open or shut', calm(() => {
  for (const on of [false, true]) {
    G.setOpen(on)
    for (let u = -11; u <= 8.9; u += 0.25) for (const v of [-1.4, -0.7, 0, 0.7, 1.4]) assert.ok(!free(without(u, v)), `${u} ${v}`)
    for (let u = -5.5; u <= 5.5; u += 0.5) assert.ok(!free(without(u, -3)), `behind ${u}`)
    const way = route(at(0, 5), at(0, -6))
    assert.ok(!crosses(way), 'the way round leads through')
    assert.ok(way.length > 25)
  }
}))
test('it opens only for a way home that is there', () => {
  assert.ok(G.opensFor({ x: -68, z: -163 }) && G.opensFor({ x: -66, z: -160 }))
  assert.ok(!G.opensFor({ x: -88.95, z: -161.97 }) && !G.opensFor(null) && !G.opensFor({}) && !G.opensFor(undefined))
})
test('shut, he does not get in', () => {
  for (let u = -5; u <= 5; u += 0.5) for (const d of [0.15, 0.9]) {
    const p = run(without(u, 8), dirOf(0, -1), d, 200)
    assert.ok(within(p.x, p.z)[1] > 1.2, `${u}: ${within(p.x, p.z)}`)
  }
})
const none = (faults) => assert.equal(faults.length, 0, faults.length + ' faults, the first: ' + faults.slice(0, 12).join(' | '))
test('open, he runs right through, straight, at every width and in long steps too', calm(() => {
  G.setOpen(true)
  const faults = []
  for (let u = -5; u <= 5; u += 0.125) for (const d of [0.075, 0.15, 0.3, 0.9]) {
    let p = without(u, 12)
    for (let i = 0; i < 200; i++) {
      const v0 = within(p.x, p.z)[1], q = run(p, dirOf(0, -1), d, 1), [a, v] = within(q.x, q.z)
      if (Math.abs(a - u) > 1e-6) { faults.push(`aside at ${u}, ${v0.toFixed(2)}, step ${d}: ${a.toFixed(2)}`); break }
      if (Math.abs(v - Math.max(FAR, v0 - d)) > 1e-6) { faults.push(`held up at ${u}, ${v0.toFixed(2)}, step ${d}`); break }
      p = q
    }
  }
  none(faults)
}))
test('at a slant, too, nothing holds him up: he glides along the side at full speed', calm(() => {
  G.setOpen(true)
  const faults = []
  for (const way of [-1, 1]) for (let u = -5; u <= 5; u += 0.25) for (let a = -8; a <= 8; a++) for (const d of [0.075, 0.15, 0.9]) {
    // In: so that he meets the front of the opening at u. Out: from the far side of it.
    const k = a / 8, l = Math.hypot(k, 1), v1 = way < 0 ? 5 : FAR, start = way < 0 ? u - k * (v1 - 2.8) : u
    let p = without(start, v1)
    for (let i = 0; i < 160; i++) {
      const [u0, v0] = within(p.x, p.z)
      if (way > 0 ? v0 > 1.5 : v0 <= FAR + 1e-6) break
      const q = run(p, dirOf(k, way), d, 1), [u2, v] = within(q.x, q.z)
      if (Math.abs(v - Math.max(FAR, v0 + (way * d) / l)) > 1e-6 && Math.abs(u0) <= WIDE) { faults.push(`${way < 0 ? 'in' : 'out'} at ${u}, slant ${k}, step ${d}: ${u0.toFixed(2)}, ${v0.toFixed(2)} to ${u2.toFixed(2)}, ${v.toFixed(2)}`); break }
      p = q
    }
  }
  none(faults)
}))
test('however he pushes, he stays in the opening and never comes out behind', calm(() => {
  G.setOpen(true)
  for (let u = -8; u <= 8; u += 0.5) for (let a = -10; a <= 10; a++) for (const d of [0.15, 0.9]) {
    let p = without(u, 6)
    if (!free(p)) continue
    for (let i = 0; i < 80; i++) {
      p = run(p, dirOf(a / 6, -1), d, 1)
      const [x, v] = within(p.x, p.z)
      if (Math.abs(x) > 12 || v > 12) break
      assert.ok(v >= FAR - 1e-6, `${u} ${a}: ${x} ${v}`)
      assert.ok(free(p) || (Math.abs(x) <= WIDE + 1e-6 && v < 2.8), `in the stone: ${x} ${v}`)
    }
  }
}))
test('coming in at v = 1 he runs on into the city, and out of the gate from anywhere in it', calm(() => {
  G.setOpen(true)
  const faults = []
  for (let u = -5; u <= 5; u += 0.125) for (const v0 of [1, 0, -1, FAR]) for (const d of [0.075, 0.15, 0.3, 0.9]) {
    const n = Math.ceil((6 - v0) / d), p = run(without(u, v0), dirOf(0, 1), d, n), [a, v] = within(p.x, p.z)
    if (Math.abs(a - u) > 1e-6 || Math.abs(v - v0 - n * d) > 1e-6) faults.push(`${u}, ${v0}, step ${d}: ${a.toFixed(2)}, ${v.toFixed(2)}`)
  }
  none(faults)
}))
test('nobody comes in from behind', calm(() => {
  G.setOpen(true)
  for (let u = -9; u <= 9; u += 0.5) for (let a = -6; a <= 6; a++) for (const d of [0.15, 0.9]) {
    const from = without(u, -6)
    if (!free(from)) continue
    let p = from
    for (let i = 0; i < 40; i++) { p = run(p, dirOf(a / 6, 1), d, 1); const [x, v] = within(p.x, p.z); if (Math.abs(x) > 11) break; assert.ok(v < -1.2, `${u} ${a}: ${x} ${v}`) }
  }
}))
test('a way to the gate leads through it while it is open, and stops before it when it is shut', calm(() => {
  const go = (a, b) => journey(a, b, 0.39)
  for (const from of [{ x: 0, z: 3 }, at(3, 14), nearest({ x: 85, z: -60 }), nearest({ x: -95, z: -185 })]) for (const goal of [{ x: -68, z: -163 }, without(3, -1), without(-4, 1)]) {
    G.setOpen(false)
    let way = G.wayIn(from, goal, go)
    assert.ok(free(way.at(-1)) && within(way.at(-1).x, way.at(-1).z)[1] > 2, 'shut')
    G.setOpen(true)
    way = G.wayIn(from, goal, go)
    const [u, v] = within(way.at(-1).x, way.at(-1).z), [a, b] = within(way.at(-2).x, way.at(-2).z)
    assert.ok(Math.abs(v - FAR) < 1e-6 && Math.abs(u) <= 4.5, 'open')
    assert.ok(b > 2 && Math.abs(a) < 5, 'from the front')
  }
  const inside = without(1, 0.5)
  assert.equal(G.wayIn(inside, { x: -68, z: -163 }, go).length, 1)
}))
test('from inside it a way anywhere else begins before the gate, and none leads through', calm(() => {
  G.setOpen(true)
  for (const goal of [{ x: 0, z: 3 }, at(0, -6), nearest({ x: -95, z: -185 })]) for (const v of [1, -2.5]) {
    const p = without(2, v), way = journey(p, goal, 0.39), first = within(way[0].x, way[0].z)
    assert.ok(first[1] > 2 && Math.abs(first[0]) < 6, `${first}`)
    assert.ok(!crosses(way))
  }
}))
test('the arrow shows the ground before it, then straight in', calm(() => {
  G.setOpen(true)
  const finder = wayfinder((a, b) => journey(a, b, 0.39), walkable), from = nearest({ x: -95, z: -185 }) // (outside the wall)
  const q = finder.aim(from, G.before({ x: -68, z: -163 }), 0)
  assert.ok(q && Math.hypot(q.x - from.x, q.z - from.z) < 17)
  assert.ok(G.straightIn(without(2, 8)) && !G.straightIn(without(2, 14)) && !G.straightIn(without(0, -4)))
  G.setOpen(false)
  assert.ok(!G.straightIn(without(2, 8)))
}))
test('a tap into the open gate means the gate; beside it, over it or from behind it does not', calm(() => {
  const eye = without(1, 14), o = { ...eye, y: 9 }, line = (u, y, v = 0) => { const p = without(u, v), d = { x: p.x - o.x, y: y - 9, z: p.z - o.z }, l = Math.hypot(d.x, d.y, d.z); return { x: d.x / l, y: d.y / l, z: d.z / l } }
  assert.equal(G.tapped(o, line(0, 3)), null)
  G.setOpen(true)
  for (const [u, y] of [[0, 0.2], [0, 6.7], [5.3, 2], [-5.3, 2]]) { const t = G.tapped(o, line(u, y)); assert.ok(t && G.inGate(t), `${u} ${y}`) }
  for (const [u, y] of [[0, 7.1], [5.7, 1], [5.2, 5], [0, -0.2]]) assert.equal(G.tapped(o, line(u, y)), null, `${u} ${y}`)
  const back = without(0, -12), t = without(0, 0), l = Math.hypot(t.x - back.x, t.z - back.z)
  assert.equal(G.tapped({ ...back, y: 2 }, { x: (t.x - back.x) / l, y: 0, z: (t.z - back.z) / l }), null)
}))
test('a save made in the gate, or home taken away with him in it, brings him before it', () => {
  for (let u = -5; u <= 5; u += 0.25) for (let v = FAR; v <= 3; v += 0.25) {
    const p = savedAt(without(u, v)), q = nearest(p), [a, b] = within(q.x, q.z)
    assert.ok(walkable(q.x, q.z), `${u} ${v}`)
    if (free(p)) continue
    assert.ok(b > 1.5 && b < 5 && Math.abs(a - u) < 1.6, `${u} ${v}: ${a} ${b}`)
  }
})
test('the ground before it is clear, and nobody stops there', () => {
  for (let u = -5.5; u <= 5.5; u += 0.5) for (let v = 2.8; v <= 25; v += 0.5) if (v <= 12 || u < 4) { // (there the forum's own corner is)
    const p = at(u, v); assert.ok(walkable(p.x, p.z), `${u} ${v}`) }
  const street = []
  for (let u = -5; u <= 5; u += 0.5) for (let v = 1; v <= 11.5; v += 0.5) { const p = without(u, v), q = at(u, v); if (nearStreet(q.x, q.z, 0.75)) street.push([u, v]); else assert.ok(atWorkshop(p.x, p.z), `${u} ${v}`) }
  assert.ok(street.every(([u, v]) => v > 7), 'the street’s own corner: ' + street.join(' '))
  console.log('the street’s own corner:', street.length, 'of 462 spots, from v', Math.min(...street.map(([, v]) => v)), 'and u', Math.min(...street.map(([u]) => u)), 'to', Math.max(...street.map(([u]) => u)))
  const before = (q, r = 0) => { const [u, v] = within(q.x, q.z); return Math.abs(u) < 5.5 + r && v > -2 && v < 25 + r }
  assert.deepEqual(yards.filter((y) => before(y, y.r)), [])
  assert.deepEqual(PLAN.loose.filter(([, , x, z]) => before({ x, z }, 1.5)), [])
  assert.deepEqual(Object.values(sites).filter((q) => before(q)).map((q) => q.id), [])
})
test('the Via Flaminia still crosses in front', () => {
  for (const via of viae.filter((v) => v.key === 'via-flaminia-urbs')) for (const q of via.segs) for (let t = 0; t <= q.l; t += 0.5) for (const off of [-via.half, 0, via.half]) {
    const x = q.x + q.dx * t - q.dz * off, z = q.z + q.dz * t + q.dx * off, [u, v] = within(x, z)
    if (Math.abs(u) < 11 && v > -4 && v < 30) assert.ok(walkable(Math.round(x), Math.round(z)) && !atWorkshop(x, z), `${u} ${v}`) // (nor is it ground the traffic leaves free)
  }
})
test('the city can still be sealed: no nook is left beside it', () => assert.deepEqual(seal(), []))
