// M1 core systems: XP curve, 13 skills, save v3 + migration of real v2 saves,
// story gates, calendar, vows, gear tiers, city mood, Athletics.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { readFileSync, readdirSync } from 'node:fs'
import { fresh, restore, replaceSave, skills, task, options, price, items, craft, visitHome, level as gameLevel } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
import { xpFor, level, progress, legacyLevel, combatLevel, oratoryBonus, MAX_LEVEL } from '../src/player/xp.js'
import { isOpen, unlock, skillOpen } from '../src/buildings/gates.js'
import { migrate, cleanV3 } from '../src/player/save-v3.js'
import { dateLabel, day, romanDate, YEAR_DAYS } from '../src/game/calendar.js'
import * as V from '../src/quests/vows.js'
import { tiers, requirement, warnings, tierNote } from '../src/player/gear.js'
import { equipment } from '../src/player/kit.js'
import { cityMood, scaled, stallOpen, busier, moods } from '../src/city/city-mood.js'
import { athletics } from '../src/player/training.js'
import { hitSkill } from '../src/arena/brawl.js'
import { flag } from '../src/quests/quests.js'
import { saveText } from './save-text.js'
import { cleanLegion } from '../src/arena/legion.js' // M2-W12
const load = (s) => restore(saveText(s), null)
const fixture = (f) => readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8')

test('XP curve: old curve to level 10, +8.5% a level after, cap 60 (M0 numbers)', () => {
  for (let L = 1; L <= 10; L++) assert.equal(xpFor(L), 20 * (L - 1) ** 2)
  assert.equal(xpFor(60), 253715)
  assert.equal(xpFor(61), xpFor(60))
  for (let L = 12; L <= 60; L++) {
    const a = xpFor(L) - xpFor(L - 1),
      b = xpFor(L - 1) - xpFor(L - 2)
    assert.ok(Math.abs(a / b - 1.085) < 0.01, 'level ' + L)
  }
  for (let L = 1; L <= 60; L++) {
    assert.equal(level(xpFor(L)), L)
    if (L > 1) assert.equal(level(xpFor(L) - 1), L - 1)
  }
  assert.equal(level(1e9), 60)
  assert.equal(gameLevel, level)
  assert.deepEqual(progress(xpFor(60) + 5), { lv: 60, earned: 5, required: 5, left: 0, ratio: 1 })
  assert.deepEqual(progress(20), { lv: 2, earned: 0, required: 60, ratio: 0, left: 60 })
})
test('13 skills, combat level and the capped Oratory bonus', () => {
  assert.equal(Object.keys(skills).length, 13)
  for (const k of ['Missile', 'Pietas', 'Athletics', 'Metalwork']) assert.equal(fresh().xp[k], 0)
  const s = fresh()
  s.xp.Brawling = xpFor(20)
  s.xp.Missile = xpFor(9)
  s.xp.Pietas = xpFor(4)
  assert.equal(combatLevel(s), 20 + 2 + 1)
  assert.equal(oratoryBonus(1), 0)
  assert.equal(oratoryBonus(5), 0.4)
  assert.ok(Math.abs(oratoryBonus(60) - 0.95) < 1e-9)
  s.xp.Oratory = xpFor(60)
  assert.equal(price(s, 'clay'), Math.ceil(2 * 1.95))
})
test('Missile, Pietas, Athletics and Metalwork each have a training method', () => {
  const s = fresh()
  assert.equal(hitSkill(s), 'Brawling')
  s.kit.owned.push('sling')
  s.kit.weapon = 'sling'
  assert.equal(hitSkill(s), 'Missile')
  s.kit.weapon = 'hasta'
  assert.equal(hitSkill(s), 'Brawling')
  // Pietas is locked until The Birds Will Not Be Hurried unlocks it.
  s.bag = { lamp: 1, libum: 1 }
  assert.equal(skillOpen(s, 'Pietas'), false)
  assert.match(visitHome(s, 'Temple'), /Laurel/)
  assert.equal(s.xp.Pietas, 0)
  unlock(s, 'pietas')
  assert.match(visitHome(s, 'Temple'), /\+15 Pietas XP/)
  assert.equal(s.xp.Pietas, 15)
  // Athletics: 1 XP / 25 m running, at most 12 a minute, nothing walking.
  const mem = {}
  assert.equal(athletics(mem, 20, 1, false), 0)
  let xp = 0
  for (let i = 0; i < 60; i++) xp += athletics(mem, 10, 0.5, true)
  assert.equal(xp, 12)
  for (let i = 0; i < 60; i++) xp += athletics(mem, 10, 1, true) // the next minute pays again
  assert.equal(xp, 24)
  // Metalwork: rivets at the kiln.
  s.bag = { scrap: 2, clay: 1 }
  assert.match(craft(s, 'Pottery', 'rivets'), /Metalwork XP/)
  assert.equal(s.bag.rivets, 1)
  assert.equal(s.xp.Metalwork, 20)
})
const v2 = readdirSync(new URL('./fixtures/', import.meta.url)).filter((f) => /^v2-.*\.json$/.test(f))
test('real v2 saves from 9ed42e4 restore, migrate to v3 and keep everything', smaller, () => {
  assert.ok(v2.length >= 5)
  for (const f of v2) {
    const old = JSON.parse(fixture(f))
    const s = restore(fixture(f), null)
    assert.ok(s, f + ' restores')
    assert.equal(s.version, 3)
    for (const k of ['gold', 'asses', 'bag', 'bank', 'kit', 'gear', 'step', 'choice', 'side', 'orders', 'watch', 'tales', 'legion', 'viae', 'posts', 'survey', 'heard', 'ground', 'errand', 'test', 'testSince', 'intro', 'graduate', 'track'])
      // M2-W12: a Round 13 drill in progress is mapped onto the five new orders (legion.js migrateAt).
      assert.deepEqual(s[k], k === 'legion' && old[k] ? cleanLegion(old[k]) : old[k], f + ' keeps ' + k)
    for (const [k, xp] of Object.entries(old.xp)) {
      assert.ok(s.xp[k] >= xp, f + ' ' + k + ' XP kept')
      assert.ok(level(s.xp[k]) >= Math.min(MAX_LEVEL, legacyLevel(xp)), f + ' ' + k + ' level kept')
    }
    for (const k of ['Missile', 'Pietas', 'Athletics', 'Metalwork']) assert.equal(s.xp[k], 0)
    const started = old.step > 0 || old.watch.index > 0
    assert.equal(s.calendar, started ? 19 : 5, f + ' calendar')
    assert.ok(isOpen(s, 'feud') && isOpen(s, 'grain'), f + ' stories open')
    assert.equal(s.opening, undefined)
    assert.deepEqual(s.quests, {})
    assert.ok(task(s), f + ' has a task')
    // Re-save and re-load: idempotent.
    assert.deepEqual(load(s), s, f + ' idempotent')
    const live = { stale: 1 }
    replaceSave(live, s)
    assert.deepEqual(load(live), s, f + ' survives replaceSave')
  }
})
test('a veteran keeps level 23 Brawling and the editor-99 save caps at 60', () => {
  const s = restore(fixture('v2-veteran.json'), null)
  assert.equal(level(s.xp.Brawling), 23)
  const t = restore(fixture('v2-editor99.json'), null)
  assert.equal(level(t.xp.Oratory), 60)
  assert.equal(level(t.xp.Cooking), 40)
})
test('older fixtures still load through v1 → v2 → v3', () => {
  for (const sha of ['a30406d', '1af1a41', 'ceac67b']) {
    const s = restore(fixture(sha + '.json'), null)
    assert.ok(s, sha)
    assert.equal(s.version, 3)
    assert.equal(Object.keys(s.xp).length, 13)
  }
})
test('malformed v3 keys are reset, never the whole save', () => {
  const s = fresh()
  Object.assign(s, {
    quests: { ok: { at: 2 }, bad: { at: -1 }, worse: 'x', 'open-door': { at: 3, done: true, flags: { side: 'pompey' } } },
    papers: [1, 2],
    dignitas: -4,
    rep: { pompeian: 60, caesarian: 900 },
    calendar: 999,
    vows: { known: ['mars'], active: 'apollo' },
    unlocks: 'pietas',
    flags: { 'rubicon-news': true, bad: { deep: 1 } },
    opening: 'yes',
    fasti: 7,
    tabellae: { kept: true },
  })
  const r = load(s)
  assert.ok(r)
  assert.deepEqual(r.quests, { ok: { at: 2 }, 'open-door': { at: 3, done: true, flags: { side: 'pompey' } } })
  assert.deepEqual(r.papers, [])
  assert.equal(r.dignitas, 0)
  assert.deepEqual(r.rep, { pompeian: 60 })
  assert.equal(r.calendar, 5)
  assert.deepEqual(r.vows, { known: [] })
  assert.deepEqual(r.unlocks, [])
  assert.deepEqual(r.flags, {})
  assert.equal(r.opening, undefined)
  assert.equal(r.fasti, undefined)
  assert.deepEqual(r.tabellae, { kept: true })
  assert.deepEqual(cleanV3(r), [])
  assert.equal(migrate({ version: 3 }).version, 3)
})
test('new journeys open on 5 January with the grain story and The Feud closed', () => {
  const s = newJourney()
  assert.equal(s.opening, true)
  assert.equal(s.calendar, 5)
  assert.equal(s.track, 'orders')
  assert.equal(task(s, 'main'), undefined)
  assert.equal(task(s, 'watch'), undefined)
  assert.ok(!options(s, 'flavia').some(([k]) => k === 'main'))
  assert.deepEqual(load(s), s)
  // A tracked gate that is still closed falls back to the contracts on load.
  assert.equal(load({ ...s, track: 'main' }).track, 'orders')
  unlock(s, 'grain')
  assert.ok(task(s, 'main'))
  assert.ok(options(s, 'flavia').some(([k]) => k === 'main'))
  unlock(s, 'feud')
  assert.ok(task(s, 'watch'))
  assert.deepEqual(load({ ...s, track: 'main' }).track, 'main')
  // The legacy journey (for older playtests) starts the pre-M1 way.
  const old = newJourney({ legacy: true })
  assert.equal(old.track, 'main')
  assert.ok(task(old))
})
test('calendar: Roman dates of pre-Julian 49 BC', () => {
  assert.equal(YEAR_DAYS, 355)
  assert.deepEqual(dateLabel(6), { roman: 'a.d. VIII Id. Ian.', english: '6 January', month: 'Ianuarius' })
  assert.equal(romanDate(1), 'Kal. Ian.')
  assert.equal(romanDate(5), 'Non. Ian.')
  assert.equal(romanDate(4), 'prid. Non. Ian.')
  assert.equal(romanDate(13), 'Id. Ian.')
  assert.equal(romanDate(17), 'a.d. XIV Kal. Feb.')
  assert.equal(romanDate(18), 'a.d. XIII Kal. Feb.')
  assert.equal(day(5, 9), 126)
  assert.equal(romanDate(126), 'a.d. VII Id. Mai.')
  assert.equal(dateLabel(day(7, 4)).english, '4 Quinctilis')
  assert.equal(romanDate(day(3, 15)), 'Id. Mart.')
})
test('vows: made at a shrine with an offering, kept or broken, amends', () => {
  const s = fresh()
  s.gold = 20
  assert.equal(V.blocked(s, 'jupiter'), 'Learn Pietas first')
  unlock(s, 'pietas')
  assert.equal(V.blocked(s, 'jupiter'), 'Not yet learned')
  V.learn(s, 'jupiter')
  assert.equal(V.blocked(s, 'jupiter'), 'Pietas 5')
  V.setVowLevel('jupiter', 1)
  assert.match(V.make(s, 'jupiter'), /made/)
  assert.equal(s.gold, 19)
  assert.equal(V.vowModifiers(s).accuracy, 1.05)
  let f = V.beginFight(s, 0)
  assert.equal(f.event({ type: 'exchange', first: true, t: 1 }), 'kept')
  assert.equal(V.endFight(s, f), 'kept')
  assert.equal(V.favour(s, 'jupiter'), 2)
  assert.equal(s.vows.active, undefined)
  V.make(s, 'jupiter')
  f = V.beginFight(s, 0)
  assert.equal(f.event({ type: 'exchange', first: false, t: 3 }), 'broken')
  assert.equal(V.vowModifiers(s, { fight: f }).accuracy, 1)
  assert.equal(V.favour(s, 'jupiter'), -8)
  assert.deepEqual(s.vows.owed, ['jupiter'])
  assert.equal(V.make(s, 'jupiter'), false)
  assert.match(V.amends(s, 'jupiter'), /Amends/)
  assert.equal(s.vows.owed, undefined)
  // Apollo: a missile hit every 20 s; damage multipliers for bosses.
  s.xp.Pietas = xpFor(15)
  V.learn(s, 'apollo')
  s.bag.libum = 1
  assert.ok(V.make(s, 'apollo', 'libum'))
  assert.equal(s.bag.libum, undefined)
  assert.equal(V.vowModifiers(s).damage.missile, 0.6)
  f = V.beginFight(s, 0)
  assert.equal(f.event({ type: 'missile-hit', t: 15 }), 'kept')
  assert.equal(f.event({ type: 'tick', t: 30 }), 'kept')
  assert.equal(f.event({ type: 'tick', t: 36 }), 'broken')
  V.setVowLevel('jupiter', 5)
  assert.equal(load(s).vows.owed[0], 'apollo')
})
test('gear tiers: every item has a tier, warnings never block', () => {
  for (const id of Object.keys(equipment)) assert.ok(id in tiers, id)
  assert.equal(tiers.vest, 0)
  assert.equal(tiers.hide, 1)
  assert.equal(tiers.galea, 2)
  assert.equal(tiers.mail, 3)
  assert.equal(tiers.imperial, 4)
  assert.equal(tiers.fulmen, 'U')
  assert.deepEqual(requirement('sling'), { tier: 1, skill: 'Missile', level: 5 })
  assert.equal(tierNote('montefortino'), 'Tier 2 · suits Brawling 10 · wear it at any level')
  for (const id of ['leathercap', 'montefortino', 'pectorale']) assert.ok(equipment[id].cost)
  const s = fresh()
  s.kit.owned.push('mail')
  s.kit.armour = 'mail'
  assert.deepEqual(warnings(s), ['Lorica hamata suits Brawling 20 · you can still wear it'])
  s.xp.Brawling = xpFor(20)
  assert.deepEqual(warnings(s), [])
})
test('city mood: flight from the Rubicon news until The Open Door, then restored', () => {
  const s = fresh()
  assert.equal(cityMood(s).id, 'normal')
  flag(s, 'rubicon-news')
  const m = cityMood(s)
  assert.equal(m.id, 'flight')
  assert.equal(m.events, false)
  assert.equal(scaled(40, m.traffic), 14)
  assert.equal(scaled(40, cityMood(fresh()).traffic), 40)
  const open = Array.from({ length: 30 }, (_, i) => stallOpen(m, i)).filter(Boolean).length
  assert.equal(open, 10)
  s.quests['open-door'] = { at: 4, done: true }
  assert.equal(cityMood(s).id, 'normal')
  assert.equal(busier(moods.flight, moods.normal).id, 'normal')
  assert.ok(Object.hasOwn(items, 'libum'))
})
