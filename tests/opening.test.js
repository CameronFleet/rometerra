// The first picture of a new journey, and Caesar's arrival, on the bigger map: nobody in the way, nobody in a wall.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { traffic, network } = await import('../src/city/traffic.js')
const { walkable } = await import('../src/city/world.js')
const { greats, within } = await import('../src/landmarks/great.js')
const film = await import('../src/quests/arrival-film.js')
const { picketSpots, standardSpots } = await import('../src/landmarks/aerarium-view.js')
const net = network()
const on = ([x, z]) => walkable(Math.round(x), Math.round(z))
test('no cart is sent out in the first moments; they come back afterwards, from far off', () => {
  const sim = traffic({ net }), p = { x: 0, z: 3 }, carts = () => sim.agents.filter((a) => !a.foot)
  sim.calm = true
  for (let i = 0; i < 1200; i++) sim.step(0.05, p, { hour: 17 }), assert.equal(carts().length, 0)
  assert.ok(sim.agents.length > 20, 'people are out')
  sim.calm = false
  for (let i = 0; i < 600; i++) { sim.step(0.05, p, { hour: 17 }); if (carts().length) break }
  assert.ok(carts().length)
  for (const a of carts()) assert.ok(Math.hypot(a.x - p.x, a.z - p.z) > 35)
})
test('no cart goes through the Arch of Severus', () => {
  const o = greats.find((q) => q.id === 'arch-severus'), kinds = new Set()
  for (const r of net.runs) r.xs.forEach((x, i) => { const [u, v] = within(o, x, r.zs[i]); if (Math.abs(u) < o.w / 2 && Math.abs(v) < o.d / 2) kinds.add(r.type) })
  assert.ok(!kinds.has('wheeled') && !kinds.has('narrow'))
})
test('Caesar’s arrival: those who leave keep to the Via Flaminia, the rider clears the Regia, the pickets stand on open ground', () => {
  for (const id of ['news', 'exodus'])
    for (let t = 0; t < 13; t += 0.5) {
      const s = film.staging(id, t)
      for (const [k, list] of Object.entries(s)) if (id === 'exodus' || k === 'courier') for (const q of list) assert.ok(on(q), `${id}, ${t} s: ${k} at ${q[0].toFixed(1)}, ${q[1].toFixed(1)}`)
    }
  for (const q of [...picketSpots, ...standardSpots]) assert.ok(on(q), 'a post at ' + q)
})
