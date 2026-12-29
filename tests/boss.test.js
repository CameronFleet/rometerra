import test from 'node:test'
import assert from 'node:assert/strict'
import { arena, bounty } from '../src/arena/boss-data.js'
import { walkable, route, sites } from '../src/city/world.js'
import { district } from '../src/map/geography.js'
import { fresh, restore } from '../src/game/game.js'
import { equip, totals } from '../src/player/kit.js'
test('Cacus has a clear arena and the fire pit connects to the Ara Maxima', () => {
  assert.equal(district(arena.x, arena.z), 'Aventinus')
  for (let x = -16; x <= 16; x++) for (let z = -16; z <= 16; z++) assert.ok(walkable(arena.x + x, arena.z + z))
  assert.ok(route(arena, sites.maxima).length > 0)
})
test('personal seeds always pay and rare kit survives a v2 round trip', () => {
  const counts = { fulmen: 0, clinker: 0 },
    s = fresh()
  for (let seed = 1; seed <= 10000; seed++) {
    const { gold, item } = bounty(seed)
    assert.equal(gold, 12)
    assert.equal(item, bounty(seed).item)
    if (item) counts[item]++
  }
  assert.ok(counts.fulmen > 200 && counts.fulmen < 300)
  assert.ok(counts.clinker > 900 && counts.clinker < 1100)
  for (const k of Object.keys(counts)) {
    s.kit.owned.push(k)
    assert.ok(equip(s.kit, k))
  }
  const loaded = restore(JSON.stringify(s), null)
  assert.equal(totals(loaded.kit).hit, 6)
  assert.equal(loaded.kit.cape, 'clinker')
})

// ---- Round 14: one citizen can wake Cacus; offline he runs in the browser (boss-data.js localCacus).
import { readFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { cacus, vitality, localCacus } from '../src/arena/boss-data.js'
import { inShape } from '../src/arena/foes.js'
import { strike } from '../src/arena/brawl.js'
import { KINDS } from '../src/arena/foes.js'
const serverCopy = homedir() + '/little-stalling-server/server/rome-mp/cacus.json'
test('the server copy of Cacus matches boss-data.js (re-export with tools/export-boss.js)', { skip: !existsSync(serverCopy) }, () => {
  assert.deepEqual(JSON.parse(readFileSync(serverCopy, 'utf8')), JSON.parse(JSON.stringify(cacus)))
})
function offline(seed = 7) {
  let t = 1000,
    r = seed
  const random = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646
  const p = { x: arena.x, z: arena.z + 3 }
  const got = []
  const game = localCacus({
    where: () => p,
    now: () => t,
    random,
    strike(a, d, rnd) {
      const roll = {}
      const dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def }, rnd, roll)
      return { dmg, kind: KINDS.indexOf(roll.kind) }
    },
  })
  for (const k of ['altar', 'fs', 'fi', 'tele', 'boom', 'fx', 'hp', 'down', 'kill', 'fsay', 'fgo']) game.on(k, (m) => got.push(m))
  const tick = (ms = 100) => {
    t += ms
    game.tick()
  }
  return { game, p, got, tick, now: () => t }
}
test('offline, a lone citizen offers flame and Cacus wakes after the kindling, with the server’s telegraphs', () => {
  const { game, p, got, tick } = offline()
  p.x += 30 // too far from the altar
  tick()
  game.send({ t: 'act', a: 'altar' })
  tick(cacus.kindleMs + 200)
  assert.equal(game.active, false)
  p.x -= 30
  game.send({ t: 'act', a: 'altar' })
  tick()
  assert.equal(got.filter((m) => m.t === 'altar').at(-1).offers, 1)
  for (let i = 0; i < cacus.kindleMs / 100 - 2; i++) tick()
  assert.equal(game.active, false)
  tick(200)
  assert.equal(game.active, true)
  assert.equal(got.find((m) => m.t === 'fs').l[0][2], vitality(1))
  game.send({ t: 'fight', k: 1000, s: [40, 49, 13, 3, 1.85, 6, 40] })
  for (let i = 0; i < 30; i++) tick()
  const t = got.find((m) => m.t === 'tele')
  assert.deepEqual([t.sh, t.n, t.ms], ['cone', 'Furnace breath', 2400])
  assert.ok(!('dmg' in t))
  // Standing in it hurts, as online.
  for (let i = 0; i < t.ms / 100 + 1; i++) tick()
  const boom = got.find((m) => m.t === 'boom')
  assert.deepEqual(boom.hit, inShape(t, p.x, p.z) ? [1] : [])
})
test('offline solo kill: a dodging citizen with decent kit beats Cacus in 1-4 minutes and gets the boss purse', () => {
  for (const seed of [3, 11, 29]) {
    const { game, p, got, tick, now } = offline(seed)
    tick()
    game.send({ t: 'act', a: 'altar' })
    tick(cacus.kindleMs)
    assert.equal(game.active, true)
    const post = { x: arena.x, z: arena.z + 1.6 }
    Object.assign(p, post)
    const start = now()
    let goal = { ...post },
      seen = 0,
      react = 0,
      pending = null,
      hits = 0
    const stats = [40, 49, 13, 3, 1.85, 6, 40]
    game.send({ t: 'fight', k: 1000, s: stats })
    for (let i = 0; i < 4000 && game.active; i++) {
      tick()
      for (const m of got.slice(seen)) {
        if (m.t === 'tele') (pending = m), (react = 8) // ~0.8 s to react
        if (m.t === 'boom') {
          if (m.hit.length) hits++
          pending = null
          goal = { ...post }
        }
        if (m.t === 'down') game.send({ t: 'fight', k: 1000, s: stats })
      }
      seen = got.length
      if (pending && --react === 0) {
        const wide = { ...pending, r: pending.r + 0.8, r2: pending.r2 ? pending.r2 - 0.8 : undefined, w: pending.sh === 'line' ? pending.w + 1.6 : pending.w && pending.w + 0.2 }
        let bd = Infinity
        for (let a = 0; a < 48; a++)
          for (let r = 0.5; r < 18; r += 0.5) {
            const x = p.x + Math.sin((a / 48) * 6.283) * r,
              z = p.z + Math.cos((a / 48) * 6.283) * r
            if (!inShape(wide, x, z) && r < bd) (bd = r), (goal = { x, z })
          }
      }
      const dx = goal.x - p.x,
        dz = goal.z - p.z,
        d = Math.hypot(dx, dz)
      if (d > 0.01) (p.x += (dx / d) * Math.min(d, 0.475)), (p.z += (dz / d) * Math.min(d, 0.475))
    }
    const took = now() - start
    assert.equal(game.active, false, 'Cacus should fall')
    assert.ok(took > 60000 && took < 240000, 'took ' + took / 1000 + ' s')
    assert.ok(hits < 4)
    const kill = got.find((m) => m.t === 'kill')
    assert.equal(kill.loot, 'boss-cacus')
    assert.ok(kill.d >= vitality(1))
    // The altar cools for two minutes after he falls.
    const last = got.filter((m) => m.t === 'altar').at(-1)
    assert.ok(last.lock > cacus.coolMs - 1000)
    game.send({ t: 'act', a: 'altar' })
    tick(cacus.kindleMs + 100)
    assert.equal(game.active, false)
  }
})
test('offline: walking away ends an unfinished fight and the altar works again at once', () => {
  const { game, p, got, tick } = offline()
  game.send({ t: 'act', a: 'altar' })
  tick(cacus.kindleMs + 100)
  assert.equal(game.active, true)
  p.x += 200
  tick()
  assert.equal(game.active, false)
  assert.ok(got.some((m) => m.t === 'fgo'))
  p.x -= 200
  tick()
  game.send({ t: 'act', a: 'altar' })
  tick(cacus.kindleMs + 100)
  assert.equal(game.active, true) // no cooling after an unfinished fight
})
