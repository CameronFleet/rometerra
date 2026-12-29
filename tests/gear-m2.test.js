// M2-W4: gear tiers 0-3, Metalwork at the Velabrum forge, crafting ladders to 20 on M2-W1's
// numbers, Titus's selling cap, dents and mending, old saves.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fresh, restore, craft, gather, provision, recipes, items, source, jobFor, workshop, imports, importPrice, healing, named, trade, price, salePrice, visitHome } from '../src/game/game.js'
import { sites } from '../src/city/world.js'
import { equipment, equip, validKit, totals } from '../src/player/kit.js'
import { fighter } from '../src/arena/brawl.js'
import { level, xpFor } from '../src/player/xp.js'
import { LADDERS, GOODS, NODES, SALE, USES, IMPORTS, SELL, ladder, craftXp, craftTime, gatherTime, dent, mend, mendBar, smithFee } from '../src/player/ladders.js'
import { tiers, requirement, onSale, outfitter, playerTier, warnings } from '../src/player/gear.js'
import { cleanV3 } from '../src/player/save-v3.js'
import { saveText } from './save-text.js'

const fixture = (f) => readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8')
const csv = (f) => {
  const [head, ...rows] = readFileSync(new URL('../docs/progression/' + f, import.meta.url), 'utf8').trim().split('\n')
  const parse = (l) => {
    const o = []
    let c = '',
      q = false
    for (const ch of l) {
      if (ch === '"') q = !q
      else if (ch === ',' && !q) o.push(c), (c = '')
      else c += ch
    }
    return [...o, c]
  }
  const h = parse(head)
  return rows.map((l) => Object.fromEntries(parse(l).map((v, i) => [h[i], v])))
}
const load = (s) => restore(saveText(s), null)

// Get n of k as a player would: gather it (training Harvest to the node's level), buy it
// from Titus, or make it (training the skill to the recipe's level).
function obtain(s, k, n) {
  let guard = 0
  while ((s.bag[k] || 0) < n) {
    assert.ok(guard++ < 200, 'cannot obtain ' + k)
    const job = jobFor(k)
    if (job) {
      const [lv, cost] = recipes[job][k]
      if (level(s.xp[job]) < lv) s.xp[job] = xpFor(lv)
      gatherAll(s, cost)
      assert.ok(craft(s, job, k), 'craft ' + k)
      continue
    }
    const site = sites[source(k)]
    assert.ok(site, 'a source for ' + k)
    if (site.type === 'gather') {
      if (level(s.xp.Harvest) < NODES[k][0]) s.xp.Harvest = xpFor(NODES[k][0])
      assert.ok(gather(s, k), 'gather ' + k)
    } else {
      assert.equal(site.id, 'titus', k + ' is sold by Titus')
      s.gold += 100
      assert.ok(provision(s, k), 'buy ' + k)
    }
  }
}
// Making one input can use up another (a linen band eats flax): repeat until all are in hand.
function gatherAll(s, cost) {
  for (let pass = 0; pass < 5 && !Object.entries(cost).every(([c, m]) => (s.bag[c] || 0) >= m); pass++)
    for (const [c, m] of Object.entries(cost)) obtain(s, c, m)
}

test('the ladders are M2-W1’s recipe table exactly', () => {
  const rows = csv('recipes.csv').filter((r) => r.key !== 'mend')
  for (const r of rows) {
    const got = LADDERS[r.skill][r.key]
    assert.ok(got, r.key)
    const inputs = Object.fromEntries(r.inputs.split(';').map((p) => p.split(':')).map(([k, n]) => [k, +n]))
    assert.deepEqual(got, [+r.level, inputs, +r.xp, +r.seconds, +r.first_xp], r.key)
    if (r.sell_as && !equipment[r.key]) assert.equal(SALE[r.key], +r.sell_as, r.key + ' sells')
    if (r.heals) assert.equal(healing[r.key], +r.heals, r.key + ' heals')
    if (r.status === 'existing') assert.equal(+r.level, +r.old_level, r.key + ' keeps its level')
  }
  assert.equal(Object.values(LADDERS).reduce((n, set) => n + Object.keys(set).length, 0), rows.length)
  for (const r of csv('training.csv').filter((r) => r.skill === 'Harvest')) assert.deepEqual(NODES[r.key], [+r.level, +r.seconds, +r.xp], r.key)
  for (const r of csv('gear-m2.csv').filter((r) => r.status === 'new')) {
    const e = equipment[r.id]
    assert.equal(e.slot, r.slot)
    for (const k of ['accuracy', 'defence', 'hit', 'block', 'max']) assert.equal(e[k] || 0, +r[k], r.id + ' ' + k)
    if (r.titus_d) assert.equal(e.cost, +r.titus_d)
    assert.equal(tiers[r.id], +r.tier)
  }
})

test('every skill has its old rung and new rungs at 5, 10, 15 and 20, each useful', () => {
  for (const job of ['Weaving', 'Medicine', 'Cooking', 'Pottery', 'Metalwork']) {
    const rows = new Set(Object.values(LADDERS[job]).map(([lv]) => lv))
    for (const lv of [1, 5, 10, 15, 20]) assert.ok(rows.has(lv), job + ' ' + lv)
    assert.equal(sites[workshop[job]]?.type, 'craft', job + ' has a workshop')
    for (const k of Object.keys(LADDERS[job])) {
      const ingredient = Object.values(recipes).some((set) => Object.values(set).some(([, c]) => c[k]))
      assert.ok(healing[k] || equipment[k] || ingredient || USES[k] || SALE[k] >= 30, job + ' ' + k + ' is useful')
    }
  }
  assert.equal(workshop.Metalwork, 'forge')
})

test('every recipe can be made at its level from obtainable inputs, and not below it', () => {
  for (const [job, set] of Object.entries(recipes))
    for (const [k, [lv, cost]] of Object.entries(set)) {
      const s = fresh()
      s.gold = 5000
      gatherAll(s, cost)
      s.xp[job] = lv > 1 ? xpFor(lv) - 1 : 0
      if (lv > 1) assert.equal(craft(s, job, k), false, k + ' locked below ' + lv)
      s.xp[job] = xpFor(lv)
      const before = s.xp[job],
        first = !s.made?.includes(k)
      assert.ok(craft(s, job, k), k + ' at ' + job + ' ' + lv)
      assert.equal(s.xp[job] - before, craftXp(recipes[job][k], first))
      if (equipment[k]) assert.ok(s.kit.owned.includes(k), k + ' goes to the kit')
      else assert.ok(s.bag[k] >= 1, k + ' in the bag')
      assert.ok(validKit(s.kit))
      assert.ok(Number.isSafeInteger(s.xp[job]))
      assert.ok(load(s), k + ' save reloads')
    }
})

test('the first make pays its lesson, repeats pay the recipe XP; times from the table', () => {
  const s = fresh()
  s.bag = { clay: 6 }
  craft(s, 'Pottery', 'tablet')
  assert.equal(s.xp.Pottery, 20) // Pottery 2: the grain story's lamp, as today
  assert.equal(level(s.xp.Pottery), 2)
  craft(s, 'Pottery', 'tablet')
  assert.equal(s.xp.Pottery, 22)
  assert.deepEqual(s.made, ['tablet'])
  assert.equal(craftTime(recipes.Metalwork.mail), 18)
  assert.deepEqual(load(s).made, ['tablet'])
})

test('gathering: XP and time by node, the new nodes need Harvest 10, 15 and 20', () => {
  const s = fresh()
  gather(s, 'water')
  assert.equal(s.xp.Harvest, 2)
  gather(s, 'fish')
  assert.equal(s.xp.Harvest, 5)
  assert.equal(gather(s, 'madder'), false)
  s.xp.Harvest = xpFor(10)
  assert.ok(gather(s, 'madder'))
  assert.equal(gather(s, 'myrtle'), false)
  assert.equal(gatherTime('water', 1), 2.8)
  assert.equal(gatherTime('water', 11), 2.24)
  assert.equal(gatherTime('water', 40), 2.24)
  for (const k of ['madder', 'myrtle', 'ash']) assert.equal(sites[k].type, 'gather')
})

test('every new item is obtainable and has a name, a value and a source', () => {
  for (const k of Object.keys(GOODS)) {
    assert.ok(items[k][0] && items[k][1] > 0 && items[k][2], k)
    assert.ok(sites[source(k)], k + ' has a source')
  }
  for (const k of Object.keys(imports)) {
    assert.equal(source(k), 'titus')
    const s = fresh()
    s.gold = 0
    s.asses = IMPORTS[k][0] * IMPORTS[k][1]
    assert.ok(provision(s, k), 'buy ' + k + ' at its listed price')
    assert.equal(s.asses + s.gold, 0)
    assert.equal(importPrice(k), IMPORTS[k][0])
  }
  for (const k of ['coolus', 'subarmalis', 'padded', 'greaves', 'montefortino', 'pectorale', 'pugio', 'gladius', 'mail', 'pilum', 'scutum'])
    assert.ok(jobFor(k), k + ' is made')
  assert.equal(source('pugio'), 'forge')
  assert.equal(named('coolus'), 'Coolus helmet')
})

test('the tier-3 iron set is complete', () => {
  for (const k of ['mail', 'gladius', 'pugio', 'pilum', 'scutum', 'coolus']) {
    assert.equal(tiers[k], 3, k)
    assert.equal(requirement(k).level, 20)
    assert.ok(equipment[k].cost, k + ' sold by Titus')
  }
  assert.equal(requirement('pilum').skill, 'Missile')
  for (const k of Object.keys(equipment)) assert.ok(tiers[k] !== undefined, k + ' has a tier')
})

test('Titus sells only up to one tier above the player', () => {
  const s = fresh()
  assert.equal(playerTier(s), 0)
  assert.ok(onSale(s, 'cap') && onSale(s, 'leathercap'))
  assert.ok(!onSale(s, 'montefortino') && !onSale(s, 'gladius') && !onSale(s, 'coolus'))
  const row = outfitter(s).find((r) => r.id === 'coolus')
  assert.equal(row.sale, false)
  assert.equal(row.note, 'Suits Brawling 20')
  s.xp.Brawling = xpFor(5)
  assert.ok(onSale(s, 'montefortino') && !onSale(s, 'gladius'))
  s.xp.Brawling = xpFor(10)
  assert.ok(onSale(s, 'gladius') && onSale(s, 'coolus') && onSale(s, 'mail'))
  assert.ok(!onSale(s, 'pilum'), 'missile pieces follow Missile')
  s.xp.Missile = xpFor(10)
  assert.ok(onSale(s, 'pilum'))
  assert.ok(!onSale(s, 'fulmen') && !onSale(s, 'subarmalis'))
})

test('owned pieces above the level stay wearable with a warning; one under-armour', () => {
  const s = fresh()
  s.kit.owned.push('coolus', 'subarmalis', 'padded')
  assert.ok(equip(s.kit, 'coolus'))
  assert.ok(equip(s.kit, 'subarmalis'))
  assert.ok(equip(s.kit, 'padded'))
  assert.equal(s.kit.under, 'padded')
  assert.ok(warnings(s).some((w) => /Coolus helmet suits Brawling 20/.test(w)))
  assert.equal(totals(s.kit).max, 2 + 4)
  assert.deepEqual(load(s).kit, s.kit)
})

test('ladder rows for the workshop UI', () => {
  const s = fresh()
  const rows = ladder(s, 'Metalwork')
  assert.deepEqual(rows.map((r) => r.level), [1, 5, 10, 15, 20])
  assert.deepEqual(rows.map((r) => r.open), [true, false, false, false, false])
  assert.ok(rows.at(-1).recipes.includes('gladius'))
  assert.deepEqual(ladder(s, 'Pottery').map((r) => r.level), [1, 2, 3, 5, 10, 15, 20])
})

test('Titus pays the listed price for 20 of a good an hour, then 1 as', () => {
  const s = fresh()
  s.bag.band = 25
  const t0 = 1e12
  const full = price(s, 'band')
  for (let i = 0; i < 20; i++) {
    assert.equal(salePrice(s, 'band', t0 + i), full)
    trade(s, 'band', t0 + i)
  }
  assert.equal(salePrice(s, 'band', t0 + 30), SELL.after)
  const before = s.gold * 16 + s.asses
  assert.match(trade(s, 'band', t0 + 30), /enough/)
  assert.equal(s.gold * 16 + s.asses - before, 1)
  assert.equal(salePrice(s, 'band', t0 + SELL.window + 1), full, 'a new hour')
  assert.equal(salePrice(s, 'tablet', t0 + 30), price(s, 'tablet'), 'per good')
  assert.ok(load(s).sales.band)
})

test('the Domus takes one piece per 30 minutes; each Insula one band per 2 minutes', () => {
  const s = fresh()
  s.bag = { vase: 2, band: 3 }
  const t = 1e12
  assert.ok(visitHome(s, 'Domus', 0, t))
  assert.equal(visitHome(s, 'Domus', 0, t + 60e3), false)
  assert.ok(visitHome(s, 'Domus', 0, t + SELL.domus))
  assert.ok(visitHome(s, 'Insula', 7, t))
  assert.equal(visitHome(s, 'Insula', 7, t + 1000), false)
  assert.ok(visitHome(s, 'Insula', 8, t + 1000), 'another Insula')
  assert.ok(visitHome(s, 'Insula', 7, t + SELL.insula))
})

test('a lost fight dents tier 2-3 body armour; mend at the forge or with Titus’s smith', () => {
  const s = fresh()
  s.kit.owned.push('mail')
  equip(s.kit, 'mail')
  const whole = fighter(s).defence
  assert.equal(dent(s.kit), 'mail')
  assert.equal(dent(s.kit), '', 'once')
  assert.equal(fighter(s).defence, whole - Math.ceil(11 / 2))
  assert.ok(load(s), 'dents save')
  assert.equal(mend(s, 'mail'), false, 'needs Metalwork 20 and an iron bar')
  s.xp.Metalwork = xpFor(20)
  assert.equal(mend(s, 'mail'), false)
  s.bag.ironbar = 1
  assert.match(mend(s, 'mail'), /mended/)
  assert.equal(fighter(s).defence, whole)
  assert.equal(s.kit.dents, undefined)
  assert.equal(mendBar('pectorale'), 'bronzebar')
  assert.equal(smithFee('mail'), Math.round(510 * 16 * 0.05))
  const t = fresh()
  t.kit.armour = 'tunic'
  assert.equal(dent(t.kit), '', 'tier 0 never dents')
})

// ---- Old saves.
test('old v2 saves keep their items and levels', () => {
  for (const f of readdirSync(new URL('./fixtures/', import.meta.url)).filter((f) => /^v2-.*\.json$/.test(f))) {
    const old = JSON.parse(fixture(f))
    const s = restore(fixture(f), null)
    assert.ok(s, f)
    for (const k of ['bag', 'bank', 'kit', 'gear', 'gold']) assert.deepEqual(s[k], old[k], f + ' keeps ' + k)
    for (const job of Object.keys(LADDERS)) if (job in old.xp) assert.ok(s.xp[job] >= old.xp[job])
    assert.deepEqual(load(s), s, f + ' idempotent')
  }
})
// An M1-era v3 save: the fields an M1 build wrote, mid-slice, with Cooking 3 (feasts),
// Pottery 2 (lamps), Metalwork 2 (rivets) and tier-2 kit worn.
function m1Save() {
  const s = fresh()
  Object.assign(s, {
    calendar: 21,
    quests: { 'first-day': { at: 4, done: true }, 'morning-call': { at: 2 } },
    papers: ['first-day'],
    dignitas: 2,
    unlocks: ['pietas'],
    vows: { known: ['jupiter'] },
    flags: { 'rubicon-news': true },
    gold: 40,
    bag: { feast: 1, lamp: 2, rivets: 3, scrap: 1, libum: 2, bread: 1, stew: 1, olives: 1 },
  })
  Object.assign(s.xp, { Cooking: 80, Pottery: 20, Metalwork: 40, Medicine: 20, Pietas: 300 })
  s.kit.owned.push('montefortino', 'pectorale')
  s.kit.head = 'montefortino'
  s.kit.armour = 'pectorale'
  return s
}
test('an M1 v3 save keeps items, kit and abilities', () => {
  const m1 = m1Save()
  const s = load(m1)
  assert.ok(s)
  assert.equal(s.version, 3)
  for (const k of ['bag', 'kit', 'gold', 'quests', 'papers', 'vows', 'unlocks', 'flags', 'calendar', 'dignitas', 'xp'])
    assert.deepEqual(s[k], m1[k], 'keeps ' + k)
  for (const [job, k] of [['Cooking', 'feast'], ['Cooking', 'stew'], ['Pottery', 'lamp'], ['Medicine', 'salve'], ['Metalwork', 'rivets']])
    assert.ok(level(s.xp[job]) >= recipes[job][k][0], 'still makes ' + k)
  assert.ok(craft(s, 'Cooking', 'feast'))
  assert.deepEqual(load(s), s, 'idempotent')
  // Rivets: made at the forge now, from the same inputs.
  s.bag = { scrap: 2, clay: 1 }
  assert.match(craft(s, 'Pottery', 'rivets'), /Metalwork XP/)
})
test('malformed M2 keys are reset, never the whole save', () => {
  const s = fresh()
  Object.assign(s, { made: [1, 2], sales: { band: [1] } })
  s.kit.dents = ['gladius']
  const r = load(s)
  assert.ok(r === null || (r.made === undefined && r.sales === undefined))
  delete s.kit.dents
  const q = load(s)
  assert.equal(q.made, undefined)
  assert.equal(q.sales, undefined)
  assert.deepEqual(cleanV3(q), [])
})
