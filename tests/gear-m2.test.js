// M2-W4: gear tiers 0-3, Metalwork at the Velabrum forge, crafting ladders to 20, old saves.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fresh, restore, craft, gather, provision, recipes, items, source, jobFor, workshop, imports, healing, named } from '../game.js'
import { sites } from '../world.js'
import { equipment, equip, validKit } from '../kit.js'
import { level, xpFor, legacyLevel } from '../xp.js'
import { LADDERS, OLD_LEVELS, GOODS, RATES, USES, ROWS, ladder, upgradeLadders, LADDER_VERSION, craftXp } from '../ladders.js'
import { tiers, requirement, onSale, outfitter, playerTier, warnings } from '../gear.js'

const fixture = (f) => readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8')
const load = (s) => restore(JSON.stringify(s), null)

// Get n of k the way a player would: gather it, buy it from Titus, or make it (training
// the skill to the recipe's level first, as a player who grinds the lower rows would).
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
    if (site.type === 'gather') gather(s, k)
    else {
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
test('every ladder has rows at 1, 5, 10, 15 and 20 and every row is useful', () => {
  for (const job of ['Weaving', 'Medicine', 'Cooking', 'Pottery', 'Metalwork']) {
    const rows = new Set(Object.values(LADDERS[job]).map(([lv]) => lv))
    assert.deepEqual([...rows].sort((a, b) => a - b), ROWS, job)
    assert.equal(workshop[job] && sites[workshop[job]]?.type, 'craft', job + ' has a workshop')
    for (const [k, r] of Object.entries(LADDERS[job])) {
      // Useful: it heals, it is kit, it is an ingredient of another recipe, a quest or
      // contract good, or it sells to Titus for more than its inputs.
      const ingredient = Object.values(recipes).some((set) => Object.values(set).some(([, c]) => c[k]))
      assert.ok(healing[k] || equipment[k] || ingredient || USES[k] || items[k]?.[1] >= 7, job + ' ' + k + ' is useful')
      assert.ok(craftXp(r) > 0)
    }
  }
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
      const before = s.xp[job]
      assert.ok(craft(s, job, k), k + ' at ' + job + ' ' + lv)
      assert.equal(s.xp[job] - before, craftXp(recipes[job][k]))
      if (equipment[k]) assert.ok(s.kit.owned.includes(k), k + ' goes to the kit')
      else assert.ok(s.bag[k] >= 1, k + ' in the bag')
      assert.ok(validKit(s.kit))
      assert.ok(load(s), k + ' save reloads')
    }
})

test('every new item is obtainable and has a name, a value and a source', () => {
  for (const k of Object.keys(GOODS)) {
    assert.ok(items[k][0] && items[k][1] > 0 && items[k][2], k)
    assert.ok(sites[source(k)], k + ' has a source')
  }
  for (const k of Object.keys(imports)) assert.equal(source(k), 'titus')
  for (const k of ['coolus', 'rudis', 'fustis', 'subarmalis', 'greaves', 'parma', 'pugio', 'gladius', 'mail', 'pilum'])
    assert.ok(equipment[k].cost || jobFor(k), k + ' is sold or made')
  assert.equal(source('pugio'), 'forge')
  assert.equal(sites.forge.job, 'Metalwork')
  assert.equal(named('coolus'), 'Coolus helmet')
})

test('the tier-3 iron set is complete and on the ladder', () => {
  for (const k of ['mail', 'gladius', 'pugio', 'pilum', 'scutum', 'coolus']) {
    assert.equal(tiers[k], 3, k)
    assert.equal(requirement(k).level, 20)
  }
  assert.equal(requirement('pilum').skill, 'Missile')
  for (const k of ['rudis', 'fustis']) assert.equal(tiers[k], 0)
  for (const k of Object.keys(equipment)) assert.ok(tiers[k] !== undefined, k + ' has a tier')
})

test('Titus sells only up to one tier above the player', () => {
  const s = fresh()
  assert.equal(playerTier(s), 0)
  assert.ok(onSale(s, 'rudis') && onSale(s, 'leathercap'))
  assert.ok(!onSale(s, 'montefortino') && !onSale(s, 'gladius') && !onSale(s, 'coolus'))
  const row = outfitter(s).find((r) => r.id === 'coolus')
  assert.equal(row.sale, false)
  assert.equal(row.note, 'Suits Brawling 20')
  s.xp.Brawling = xpFor(5)
  assert.ok(onSale(s, 'montefortino') && !onSale(s, 'gladius'))
  s.xp.Brawling = xpFor(10)
  assert.ok(onSale(s, 'gladius') && onSale(s, 'coolus') && onSale(s, 'mail'))
  // Missile weapons follow Missile.
  assert.ok(!onSale(s, 'pilum'))
  s.xp.Missile = xpFor(10)
  assert.ok(onSale(s, 'pilum'))
  // Uniques and unpriced pieces are never sold.
  assert.ok(!onSale(s, 'fulmen') && !onSale(s, 'subarmalis'))
})

test('owned pieces above the level stay wearable with a warning', () => {
  const s = fresh()
  s.kit.owned.push('coolus', 'subarmalis')
  assert.ok(equip(s.kit, 'coolus'))
  assert.ok(equip(s.kit, 'subarmalis'))
  assert.equal(s.kit.head, 'coolus')
  assert.equal(s.kit.under, 'subarmalis')
  assert.ok(warnings(s).some((w) => /Coolus helmet suits Brawling 20/.test(w)))
  assert.deepEqual(load(s).kit, s.kit)
})

test('ladder rows for the workshop UI', () => {
  const s = fresh()
  const rows = ladder(s, 'Metalwork')
  assert.deepEqual(rows.map((r) => r.level), ROWS)
  assert.deepEqual(rows.map((r) => r.open), [true, false, false, false, false])
  assert.ok(rows.at(-1).recipes.includes('gladius'))
  s.xp.Metalwork = xpFor(15)
  assert.deepEqual(ladder(s, 'Metalwork').map((r) => r.open), [true, true, true, true, false])
})

test('gathering and crafting pay from the rates table', () => {
  const s = fresh()
  gather(s, 'water')
  assert.equal(s.xp.Harvest, RATES.gather.xp)
  s.bag.flax = 2
  craft(s, 'Weaving', 'band')
  assert.equal(s.xp.Weaving, RATES.craftXp[1])
})

// ---- Old saves.
const couldMake = (old, job, k) => legacyLevel(old.xp[job] || 0) >= OLD_LEVELS[job][k]
test('old v2 saves keep their items and can still make everything they could', () => {
  for (const f of readdirSync(new URL('./fixtures/', import.meta.url)).filter((f) => /^v2-.*\.json$/.test(f))) {
    const old = JSON.parse(fixture(f))
    const s = restore(fixture(f), null)
    assert.ok(s, f)
    assert.equal(s.ladder, LADDER_VERSION)
    for (const k of ['bag', 'bank', 'kit', 'gear', 'gold']) assert.deepEqual(s[k], old[k], f + ' keeps ' + k)
    for (const [job, set] of Object.entries(OLD_LEVELS)) {
      if (!(job in old.xp)) continue
      assert.ok(s.xp[job] >= old.xp[job], f + ' ' + job + ' XP never falls')
      for (const k of Object.keys(set))
        if (couldMake(old, job, k)) assert.ok(level(s.xp[job]) >= recipes[job][k][0], f + ' can still make ' + k)
    }
    assert.deepEqual(load(s), s, f + ' idempotent')
  }
})

// An M1-era v3 save: the fields an M1 build wrote (no `ladder`), mid-slice, with a
// Cooking 3 player who could make feasts and a Pottery 2 player who could make lamps.
function m1Save() {
  const s = fresh()
  delete s.ladder
  Object.assign(s, {
    calendar: 21,
    quests: { 'first-day': { at: 4, done: true }, 'morning-call': { at: 2 } },
    papers: ['first-day'],
    dignitas: 2,
    unlocks: ['pietas'],
    vows: { known: ['jupiter'] },
    flags: { 'rubicon-news': true },
    gold: 40,
    bag: { feast: 1, lamp: 2, rivets: 3, scrap: 1, libum: 2 },
  })
  s.xp.Cooking = 80 // level 3
  s.xp.Pottery = 20 // level 2
  s.xp.Metalwork = 40 // level 2 (rivets)
  s.xp.Medicine = 20 // level 2: salve
  s.xp.Pietas = 300
  s.kit.owned.push('montefortino', 'pectorale')
  s.kit.head = 'montefortino'
  s.kit.armour = 'pectorale'
  return s
}
test('an M1 v3 save keeps items, kit and abilities, and only gains levels', () => {
  const m1 = m1Save()
  const s = load(m1)
  assert.ok(s)
  assert.equal(s.version, 3)
  assert.equal(s.ladder, LADDER_VERSION)
  for (const k of ['bag', 'kit', 'gold', 'quests', 'papers', 'vows', 'unlocks', 'flags', 'calendar', 'dignitas'])
    assert.deepEqual(s[k], m1[k], 'keeps ' + k)
  for (const [k, xp] of Object.entries(m1.xp)) assert.ok(s.xp[k] >= xp, k + ' never falls')
  assert.ok(level(s.xp.Cooking) >= recipes.Cooking.feast[0], 'still makes feasts')
  assert.ok(level(s.xp.Cooking) >= recipes.Cooking.stew[0], 'still makes stew')
  assert.ok(level(s.xp.Medicine) >= recipes.Medicine.salve[0], 'still makes salve')
  assert.ok(level(s.xp.Pottery) >= recipes.Pottery.lamp[0], 'still makes lamps')
  assert.equal(level(s.xp.Pottery), 2, 'lamps stayed at 1: no bump needed')
  assert.equal(s.xp.Metalwork, 40, 'rivets stayed at 1')
  s.bag.bread = 1
  s.bag.stew = 1
  s.bag.olives = 1
  assert.ok(craft(s, 'Cooking', 'feast'))
  assert.deepEqual(load(s), s, 'idempotent')
})
test('a new save that reaches Cooking 2 under the ladders is not raised on reload', () => {
  const s = fresh()
  s.xp.Cooking = 20
  const r = load(s)
  assert.equal(r.xp.Cooking, 20)
  assert.deepEqual(upgradeLadders(r), [])
  const bad = { ...s, ladder: 'x' }
  assert.equal(load(bad).ladder, LADDER_VERSION)
})
