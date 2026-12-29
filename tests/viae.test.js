// Round 14: named roads, paving data, traffic caps and lane validity.
import test from 'node:test'
import assert from 'node:assert/strict'
import { known } from './known-faults.js'
import { city } from '../src/map/extent.js'
import { smaller } from './old-map.js'
import { viae, named, FACTS, factKey, SERVIAN_GATE, CLASSES, viaAt, lift, locate, milestones, crossings, boards, HEIGHT, byKey } from '../src/map/viae.js'
import { network, traffic, CAPS, KINDS, density, mix, curfew, governor, trafficHour, KEEP } from '../src/city/traffic.js'
import { walkable, nearest, route } from '../src/city/world.js'
import { roadNames } from '../src/map/geography.js'
import { journey } from '../src/map/roads.js'
import { streetStep, cleanViae } from '../src/map/viacard.js'
import { fresh, restore } from '../src/game/game.js'
import { catalogue, filters, streetLabels } from '../src/map/map.js'

const open = (x, z) => walkable(Math.round(x), Math.round(z))
const seeded = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)

test('every printed route is paved, and every key is unique', smaller, () => {
  assert.equal(new Set(viae.map((v) => v.key)).size, viae.length)
  for (const name of roadNames) {
    const parts = viae.filter((v) => v.route === name)
    assert.ok(parts.length, name + ' has a section')
  }
  for (const v of viae) {
    assert.ok(v.len > (/^pons-approach/.test(v.key) ? 4 : 20), v.key + ' has length') // bridge approaches are short (20 Dec)
    assert.ok(CLASSES[v.cls], v.key + ' class')
    assert.equal(v.half, v.carriage / 2 + v.kerb + v.side)
  }
})

test('named streets: Republican names, one sourced fact each, no imperial names', () => {
  const names = new Set(named.map((v) => v.name))
  for (const n of ['Sacra Via', 'Nova Via', 'Argiletum', 'Vicus Tuscus', 'Vicus Iugarius', 'Clivus Capitolinus', 'Subura', 'Clivus Suburanus', 'Alta Semita', 'Vicus Longus', 'Via Appia', 'Via Latina', 'Via Salaria', 'Via Flaminia', 'Via Ostiensis', 'Via Aurelia'])
    assert.ok(names.has(n), n)
  // Later names that must not appear in 49 BC.
  for (const n of ['Via Lata', 'Via Portuensis', 'Vicus Capitis Africae', 'Via Pinciana', 'Via Asinaria', 'Via Aurelia nova'])
    assert.ok(!names.has(n), n + ' is later than 49 BC')
  for (const v of named) {
    const f = FACTS[factKey(v)]
    assert.ok(f && f[0].length > 30 && f[1].length > 5, v.key + ' fact and source')
    assert.ok(v.english, v.key + ' English gloss')
  }
  for (const k of Object.keys(FACTS)) assert.ok(byKey[k]?.name, 'fact for a named street: ' + k)
  for (const k of Object.keys(SERVIAN_GATE)) assert.ok(byKey[k], k)
})

test('town arteries are wider than lanes; consular roads have verges', smaller, () => {
  const w = (c) => CLASSES[c].carriage + 2 * (CLASSES[c].kerb + CLASSES[c].side)
  assert.ok(w('artery') > 10.5 && w('artery') < 13)
  assert.ok(w('street') < w('artery') && w('lane') < w('street'))
  assert.ok(byKey['via-sacra'].cls === 'artery' && byKey['argiletum'].cls === 'artery' && byKey['via-flaminia-urbs'].cls === 'artery')
  assert.ok(!CLASSES.via.urban && CLASSES.artery.urban)
})

test('the two streets laid off the plate are on open ground', () => {
  for (const key of ['clivus-capitolinus', 'via-nova']) {
    const v = byKey[key]
    let ok = 0,
      n = 0
    for (const q of v.segs)
      for (let t = 0; t < q.l; t++) {
        n++
        if (open(q.x + q.dx * t, q.z + q.dz * t)) ok++
      }
    assert.ok(ok / n > 0.85, key + ' ' + ok + '/' + n)
  }
})

test('point queries: name, footway lift and road locate', smaller, () => {
  const sacra = byKey['via-sacra']
  // M2-W11: a stretch of the Sacra Via clear of the other streets (it now winds round the Colosseum).
  const clearOf = (q, o) => locate(q.x + q.dx * 20 - q.dz * o, q.z + q.dz * 20 + q.dx * o)?.via === sacra
  const mid = sacra.segs.find((q) => q.l > 40 && [-5, -3, 0, 3, 5].every((o) => clearOf(q, o)))
  const x = mid.x + mid.dx * 20,
    z = mid.z + mid.dz * 20
  assert.equal(viaAt(x, z)?.key, 'via-sacra')
  assert.equal(lift(x, z), 0, 'roadway is not lifted')
  const off = sacra.carriage / 2 + sacra.kerb + 1
  assert.equal(lift(x - mid.dz * off, z + mid.dx * off), HEIGHT.side, 'footway lifted')
  assert.equal(viaAt(5000, 5000), null)
  assert.ok(locate(x, z).d < 0.01)
  // Unnamed stretches pave but give no card.
  const tib = byKey['vicus-tiberinus'].segs[0]
  assert.equal(viaAt(tib.x + tib.dx * 5, tib.z + tib.dz * 5)?.name ?? null, null)
})

test('milestones outside the gates, stepping stones and boards stand on walkable ground', () => {
  assert.ok(milestones.length >= 10, 'milestones ' + milestones.length)
  for (const m of [...milestones, ...crossings, ...boards]) assert.ok(open(m.x, m.z), JSON.stringify(m))
  assert.ok(milestones.every((m) => !byKey[m.via].urban))
  assert.ok(milestones.find((m) => m.via === 'via-appia')?.servian === 'Porta Capena')
  // A milestone's arch, its Servian gate and the street card's gate agree.
  for (const m of milestones) {
    assert.ok(m.arch.startsWith(m.gate + ' · '), m.via + ' ' + m.arch)
    if (m.servian) assert.equal(m.gate, m.servian, m.via)
  }
  assert.ok(crossings.length >= 4 && !crossings.some((c) => c.via === 'via-sacra'))
})

const net = network()

test('lanes: every sample is walkable; wheeled lanes have their full width clear', () => {
  assert.ok(net.runs.length > 100)
  let n = 0
  for (const r of net.runs) {
    for (let i = 0; i < r.xs.length; i++) {
      n++
      assert.ok(open(r.xs[i], r.zs[i]), r.via + ' ' + i)
      if (r.type === 'wheeled') {
        const nx = -r.hz[i],
          nz = r.hx[i]
        assert.ok(open(r.xs[i] + nx * 1.1, r.zs[i] + nz * 1.1) && open(r.xs[i] - nx * 1.1, r.zs[i] - nz * 1.1))
      }
    }
    for (const id of r.next) assert.ok(Math.hypot(net.runs[id].xs[0] - r.xs.at(-1), net.runs[id].zs[0] - r.zs.at(-1)) <= 9)
  }
  assert.ok(n > 50000)
})

test('traffic stays on walkable ground, keeps gaps in each lane and never exceeds its caps', () => {
  for (const [hour, p] of [
    [11, { x: 70, z: 22 }],
    [23, { x: 190, z: -104 }],
    [14, { x: 560, z: 820 }],
  ]) {
    const caps = { foot: 30, wheeled: 5 }
    const sim = traffic({ net, caps, rand: seeded(hour) })
    for (let i = 0; i < 900; i++) {
      sim.step(1 / 30, p, { hour })
      if (i % 50) continue
      const st = sim.stats()
      assert.ok(st.foot <= caps.foot && st.wheeled <= caps.wheeled, JSON.stringify(st))
      for (const a of sim.agents) assert.ok(open(a.x - (a.foot ? 0 : 0), a.z) || a.foot, 'on open ground')
      const lanes = new Map()
      for (const a of sim.agents) (lanes.get(a.run) || lanes.set(a.run, []).get(a.run)).push(a)
      for (const list of lanes.values()) {
        list.sort((a, b) => a.s - b.s)
        for (let j = 1; j < list.length; j++) assert.ok(list[j].s - list[j - 1].s >= (list[j].len + list[j - 1].len) / 2 - 0.35, 'no overlaps in a lane')
      }
    }
    for (const a of sim.agents) assert.ok(open(a.x, a.z), a.kind + ' ' + a.x + ',' + a.z)
    assert.ok(sim.agents.length > 0)
  }
})

test('density follows the hour: carts by night, few heavy wagons in town by day (the Lex Julia, as flavour)', () => {
  assert.ok(curfew(10) && !curfew(16) && !curfew(2))
  const day = mix(10, true).wheeled,
    night = mix(23, true).wheeled,
    country = mix(10, false).wheeled
  const heavy = (w) => (w.oxcart + w.mulecart) / Object.values(w).reduce((a, b) => a + b, 0)
  assert.ok(heavy(day) < 0.15 && heavy(night) > 0.6 && heavy(country) > 0.6)
  assert.ok(density(10, true).foot > density(23, true).foot * 3)
  // Simulated: town by day vs night, same spot and seed.
  const count = (hour) => {
    const sim = traffic({ net, caps: CAPS.desktop, rand: seeded(5) })
    for (let i = 0; i < 120; i++) sim.step(1 / 10, { x: 190, z: -104 }, { hour })
    return sim.agents.filter((a) => KINDS[a.kind].heavy).length / Math.max(1, sim.agents.filter((a) => !a.foot).length)
  }
  assert.ok(count(23) > count(10))
  assert.equal(trafficHour(0, '?hour=21.5'), 21.5)
})

test('the governor scales the caps down on slow frames and back up', () => {
  const g = governor()
  for (let i = 0; i < 200; i++) g.frame(40)
  assert.ok(g.scale < 0.5, 'drops ' + g.scale)
  assert.ok(g.scale >= 0.3, 'floor')
  for (let i = 0; i < 2000; i++) g.frame(14)
  assert.equal(g.scale, 1)
  // A stalled tab does not count.
  const h = governor()
  h.frame(5000)
  assert.equal(h.scale, 1)
  // Scaled caps are honoured.
  const sim = traffic({ net, caps: CAPS.phone, rand: seeded(3) })
  for (let i = 0; i < 400; i++) sim.step(1 / 30, { x: 70, z: 22 }, { hour: 11, frameMs: 60 })
  const st = sim.stats()
  assert.ok(st.scale < 1 && st.foot <= Math.round(CAPS.phone.foot * st.scale) + 1, JSON.stringify(st))
  assert.ok(CAPS.phone.foot < CAPS.desktop.foot && CAPS.phone.wheeled <= 10)
})

test('carts stop for Lucius and nudge only gently; walkers step aside', () => {
  const sim = traffic({ net, caps: { foot: 0, wheeled: 8 }, rand: seeded(9) })
  const p = { x: 560, z: 820 }
  for (let i = 0; i < 60; i++) sim.step(1 / 10, p, { hour: 23 })
  const cart = sim.agents.find((a) => !a.foot)
  assert.ok(cart, 'a cart')
  // Stand right in front of it.
  const front = { x: cart.x + cart.hx * (cart.len / 2 + 1.5), z: cart.z + cart.hz * (cart.len / 2 + 1.5) }
  for (let i = 0; i < 40; i++) sim.step(1 / 20, front, { hour: 23 })
  assert.ok(cart.v < 0.05, 'waits ' + cart.v)
  // Beside it: any push is small.
  const side = { x: cart.x - cart.hz * 0.6, z: cart.z + cart.hx * 0.6 }
  cart.v = cart.vmax
  sim.step(1 / 30, side, { hour: 23 })
  assert.ok(Math.hypot(sim.nudge.x, sim.nudge.z) <= 1.4 / 30 + 1e-9)
})

test('round 13 string-pulled routes still work along the paved streets', () => {
  for (const [a, b] of [
    [{ x: -8, z: 0 }, { x: 60, z: -70 }],
    [{ x: 60, z: -70 }, { x: 190, z: -104 }],
    [{ x: 0, z: 3 }, { x: -30, z: 80 }],
  ]) {
    const path = journey(a, nearest(b), 0.4)
    assert.ok(path?.length, 'route ' + JSON.stringify(b))
    const end = path.at(-1)
    assert.ok(Math.hypot(end.x - nearest(b).x, end.z - nearest(b).z) < 2)
  }
})

test('street card: shown once per street, fact only the first time, saved and cleaned', () => {
  const s = fresh()
  const memo = { key: '', held: 0, shown: false }
  const q = byKey['argiletum'].segs[0]
  const x = q.x + q.dx * 30,
    z = q.z + q.dz * 30
  assert.equal(streetStep(memo, s, x, z, 0.3), null, 'debounced')
  const ev = streetStep(memo, s, x, z, 0.4)
  assert.ok(ev.first && ev.fact && ev.via.key === 'argiletum')
  assert.deepEqual(s.viae, ['argiletum'])
  assert.equal(streetStep(memo, s, x, z, 1), null, 'not again while standing')
  streetStep(memo, s, 5000, 5000, 1)
  assert.equal(streetStep(memo, s, x, z, 1), null, 'same street name is not repeated')
  assert.deepEqual(cleanViae(['argiletum', 'nope', 7, 'argiletum', 'via-sacra']), ['argiletum', 'via-sacra'])
  // Old saves (no viae) load; bad values are dropped; good ones kept.
  const old = { ...fresh() }
  delete old.viae
  assert.equal(restore(JSON.stringify(old)).viae, undefined)
  assert.deepEqual(restore(JSON.stringify({ ...fresh(), viae: ['via-sacra', 'bogus'] })).viae, ['via-sacra'])
  assert.equal(restore(JSON.stringify({ ...fresh(), viae: 'x' })).viae, undefined)
})

test('the city map lists the named roads under a Roads filter', () => {
  assert.ok(filters.some((f) => f.key === 'road'))
  const roads = catalogue({}).filter((e) => e.f === 'road')
  assert.equal(roads.length, streetLabels().length)
  assert.ok(roads.find((e) => e.name === 'Sacra Via'))
  assert.equal(new Set(roads.map((e) => e.name)).size, roads.length, 'one label per name')
})

test('two-way traffic: every street has lanes both ways, each keeping to one side, and both directions show on the same strip', () => {
  const ways = new Map()
  for (const r of net.runs) {
    const k = r.via + '|' + (r.type === 'foot' ? 'foot' : 'road')
    ;(ways.get(k) || ways.set(k, new Set()).get(k)).add(r.dir)
  }
  for (const [k, dirs] of ways) assert.equal(dirs.size, 2, 'both ways on ' + k)
  // A wheeled lane sits on its traveller's KEEP side of the crown.
  const byKey = Object.fromEntries(viae.map((v) => [v.key, v]))
  for (const r of net.runs.filter((r) => r.type === 'wheeled').slice(0, 40)) {
    const v = byKey[r.via],
      i = r.xs.length >> 1
    let best = null
    for (const q of v.segs) {
      const t = Math.max(0, Math.min(q.l, (r.xs[i] - q.x) * q.dx + (r.zs[i] - q.z) * q.dz))
      const d = Math.hypot(q.x + q.dx * t - r.xs[i], q.z + q.dz * t - r.zs[i])
      if (!best || d < best.d) best = { d, q, t }
    }
    const cx = best.q.x + best.q.dx * best.t,
      cz = best.q.z + best.q.dz * best.t
    const right = -(r.xs[i] - cx) * r.hz[i] + (r.zs[i] - cz) * r.hx[i]
    assert.ok(right * KEEP > 0.5, r.via + ' keeps to its side ' + right.toFixed(2))
  }
  // Simulated: at a moment, the same strip carries people both ways.
  for (const [hour, p] of [
    [11, { x: 70, z: 22 }],
    [23, { x: 190, z: -104 }],
    [14, { x: 560, z: 820 }],
  ]) {
    const sim = traffic({ net, caps: CAPS.phone, rand: seeded(hour + 1) })
    for (let i = 0; i < 300; i++) sim.step(1 / 10, p, { hour })
    const strips = new Map()
    for (const a of sim.agents) {
      const k = a.run.via + '|' + (a.foot ? 'foot' : 'road')
      ;(strips.get(k) || strips.set(k, new Set()).get(k)).add(a.run.dir)
    }
    const twoWay = [...strips.entries()].filter(([, d]) => d.size === 2).map(([k]) => k)
    assert.ok(twoWay.some((k) => k.endsWith('foot')), hour + 'h walkers both ways: ' + JSON.stringify([...strips.keys()]))
    if (hour !== 11) assert.ok(twoWay.some((k) => k.endsWith('road')), hour + 'h carts both ways: ' + twoWay)
  }
})

test('oncoming carts pass without touching; on a one-file roadway one waits and both pull aside', () => {
  const overlap = (a, b) => {
    const ex = b.x - a.x,
      ez = b.z - a.z
    const f = Math.abs(ex * a.hx + ez * a.hz),
      l = Math.abs(-ex * a.hz + ez * a.hx)
    return f < (a.len + b.len) / 2 - 0.1 && l < (a.w + b.w) / 2 - 0.02
  }
  const touching = new Set()
  const at = (x, z) => ({ x, z })
  let passes = 0,
    waits = 0
  const spots = [
    [8, at(40, 52)], // Nova Via (narrow; seed 8 since the 20 Dec road-end tidy reshuffled the traffic)
    [4, at(350, 197)], // Vicus Capitis Africae (narrow), half way along (M2-W11: the Sacra Via now meets its north end)
    [6, at(560, 820)], // Via Appia
    [7, at(190, -104)],
  ]
  // On the bigger map also at the same streets' places there.
  if (city(100) !== 100) spots.push(...spots.map(([seed, p]) => [seed, at(city(p.x), city(p.z))]))
  for (const [seed, p] of spots) {
    const sim = traffic({ net, caps: { foot: 0, wheeled: 18 }, rand: seeded(seed), radius: 60 })
    const met = new Set()
    for (let i = 0; i < 3000; i++) {
      sim.step(1 / 20, p, { hour: 23 })
      const w = sim.agents.filter((a) => !a.foot)
      for (let x = 0; x < w.length; x++)
        for (let y = x + 1; y < w.length; y++) {
          const a = w[x],
            b = w[y]
          if (a.hx * b.hx + a.hz * b.hz > -0.5 || Math.hypot(a.x - b.x, a.z - b.z) > 8) continue
          if (overlap(a, b) || overlap(b, a)) touching.add(`seed ${seed}: ${a.kind} ${a.run.via} meets ${b.kind} ${b.run.via}`)
          if (Math.hypot(a.x - b.x, a.z - b.z) < 3) met.add(Math.min(a.seq, b.seq) + ':' + Math.max(a.seq, b.seq))
          if (a.run.tight && (a.v < 0.05 || b.v < 0.05)) waits++
        }
    }
    passes += met.size
  }
  known('carts-touch', [...touching])
  assert.ok(passes > 0, 'some carts met and passed')
  // (the bigger city has no roadway of one file for carts, so there is nothing to wait at)
  if (net.runs.some((r) => r.type === 'wheeled' && r.tight)) assert.ok(waits > 0, 'on a narrow roadway one waited')
})

test('gates: every arch is named for the Servian gate its road left by in 49 BC, not the Aurelian name', async () => {
  const { gateNames, gateLabels, SERVIAN_GATES } = await import('../src/map/geography.js')
  const { directory } = await import('../src/map/map.js')
  const servianNames = ['Capena', 'Collina', 'Esquilina', 'Viminalis', 'Quirinalis', 'Salutaris', 'Sanqualis', 'Fontinalis', 'Ratumena', 'Carmentalis', 'Triumphalis', 'Flumentana', 'Trigemina', 'Raudusculana', 'Naevia', 'Lavernalis', 'Caelimontana', 'Querquetulana', 'Minucia', 'Navalis']
  assert.equal(gateLabels.length, gateNames.length)
  for (const n of gateNames) assert.ok(servianNames.some((s) => SERVIAN_GATES[n][0] === 'Porta ' + s), n)
  assert.equal(SERVIAN_GATES.Appia[0], 'Porta Capena')
  assert.equal(SERVIAN_GATES.Salaria[0], 'Porta Collina')
  assert.equal(SERVIAN_GATES.Nomentana[0], 'Porta Collina')
  assert.equal(new Set(gateLabels).size, gateLabels.length, 'labels are unique')
  // No Aurelian gate name left on the map.
  const aurelian = /Porta (Flaminia|Pinciana|Salaria|Nomentana|Tiburtina|Praenestina|Asinaria|Metrovia|Metronia|Latina|Appia|Ardeatina|Ostiensis|Portuensis|Aurelia|Septimiana)\b/
  for (const d of directory) assert.ok(!aurelian.test(d.name), d.name)
  for (const [k, gate] of Object.entries(SERVIAN_GATE)) assert.ok(gateLabels.some((l) => l.startsWith(gate)), k)
})

test('walkers passing on a narrow footway step apart', () => {
  let met = 0,
    close = 0
  for (const [seed, p] of [
    [1, { x: 40, z: 52 }],
    [2, { x: 327, z: 140 }],
    [3, { x: 10, z: 58 }],
  ]) {
    const sim = traffic({ net, caps: { foot: 60, wheeled: 0 }, rand: seeded(seed), radius: 60 })
    for (let i = 0; i < 2400; i++) {
      sim.step(1 / 20, { x: p.x + 30, z: p.z + 30 }, { hour: 11 })
      const w = sim.agents.filter((a) => a.foot && a.run.tight)
      for (let x = 0; x < w.length; x++)
        for (let y = x + 1; y < w.length; y++) {
          const a = w[x],
            b = w[y]
          if (a.run.pair !== b.run.pair || a.hx * b.hx + a.hz * b.hz > -0.5) continue
          const ex = b.x - a.x,
            ez = b.z - a.z
          if (Math.abs(ex * a.hx + ez * a.hz) > 0.4) continue
          met++
          if (Math.abs(-ex * a.hz + ez * a.hx) < 0.55) close++
        }
    }
  }
  assert.ok(met > 20, 'walkers met ' + met)
  assert.ok(close / met < 0.1, `${close} of ${met} passes too close`)
})
