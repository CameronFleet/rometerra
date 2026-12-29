// M1 (W6b): The Hearth quests (quests/hearth.js) through the real engine: The Birds Will Not
// Be Hurried and Nine Black Beans, the sacred chickens' puzzle in W4's game with W3's
// evidence, the rite's words, the Lemures vow adapter and the readings in the Commentarii.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as Q from '../src/quests/quests.js'
import { quests as registry } from '../quests/index.js'
import { quests as hearth, chickensData, riteData, lemuresVowMods, breaks, hearthPlaces, reading } from '../quests/hearth.js'
import { text } from '../quests/text-slice.js'
import { minigames, places, papers } from '../src/game/registry.js'
import { create, input, tick, sliceGames } from '../src/minigames/slice-games.js'
import { fresh, money } from '../src/game/game.js'
import { level, combatLevel } from '../src/player/xp.js'
import { isOpen, skillOpen } from '../src/buildings/gates.js'
import { blocked, make, beginFight, endFight, vowModifiers } from '../src/quests/vows.js'
import { lemures as L, simulate, ledger } from '../src/arena/lemures-data.js'
import { strike } from '../src/arena/brawl.js'
import { walkable, sites } from '../src/city/world.js'

const birds = registry.birds,
  beans = registry.beans
const won = { status: 'won' }
// A save just after The Morning Call (W6a's quest; only its record in the save matters here).
function afterMorningCall() {
  const s = fresh()
  Object.assign(s, { opening: true, calendar: 6, quests: { prologue: { at: 9, done: true }, 'morning-call': { at: 9, done: true } } })
  s.xp.Scribing = 450
  return s
}
// Feed the way a player who read the tip would: grain by the hungry (white) birds, away from
// the fed ones.
function feedChickens(st) {
  for (let i = 0; i < 4000 && st.status === 'play'; i++) {
    if (!st.piles.some((p) => p.left > 0)) {
      const hungry = st.hens.filter((h) => h.hungry),
        c = hungry.reduce((a, h) => ({ x: a.x + h.x / hungry.length, y: a.y + h.y / hungry.length }), { x: 0, y: 0 })
      input(st, 'scatter', c.x + 0.05, c.y)
    }
    tick(st, 0.05)
  }
  return st
}

test('hearth quests are registered with the slice ids, series, dates and requirements', () => {
  assert.equal(birds.series, 'hearth')
  assert.equal(beans.series, 'hearth')
  assert.equal(birds.date, 7)
  assert.equal(beans.date, 126) // 9 May in the pre-Julian year
  assert.deepEqual(birds.requires.quests, ['morning-call'])
  assert.deepEqual(beans.requires.quests, ['open-door'])
  assert.deepEqual(beans.requires.open, ['pietas'])
  assert.equal(beans.recollection, true)
  assert.equal(beans.advised, 8)
  for (const q of hearth) for (const st of q.steps) if (Q.stepPlace(st)) assert.ok(places[Q.stepPlace(st)] || sites[Q.stepPlace(st)], st.id) // M2: Livia and the oven are world sites
  for (const p of Object.values(hearthPlaces)) assert.ok(walkable(p.x, p.z), p.name + ' is walkable')
  assert.ok(papers[ledger]?.text.includes('dolphin'))
  assert.ok(minigames['birds-chickens'] && minigames['birds-feed'] && minigames['beans-rite'])
  // The order the story needs: name the feeder, the accusation and the ruling (silence, the
  // cage opens), and only then the feeding and the sign.
  const ids = birds.steps.map((s) => s.id)
  assert.deepEqual(ids.slice(ids.indexOf('puzzle'), ids.indexOf('sign') + 1), ['puzzle', 'accuse', 'ruling', 'feed', 'sign'])
  assert.match(text.birds.steps.ruling.at(-1)[1], /Opening the cage/)
})

test('the chickens puzzle: W3 evidence in W4 shape, and W3 and W4 agree on the answer', () => {
  const b = text.birds
  // W3: the culprit is the one testimony that is false; the birds that count come from the
  // keeper's cage and are hungry.
  assert.equal(b.testimonies.find((t) => !t.true).speaker, b.answer.culprit)
  const counts = b.coops.filter((c) => c.cage && !c.fed)
  assert.deepEqual(counts.map((c) => c.id), [b.answer.birds])
  // Mapped for W4's engine.
  assert.equal(chickensData.answer.feeder, 'rival')
  assert.equal(chickensData.answer.coop, 'r')
  assert.equal(chickensData.suspects.length, 4)
  assert.ok(chickensData.suspects.some((s) => s.id === 'rival' && s.name === 'Zoilus'))
  assert.equal(chickensData.evidence.length, b.testimonies.length + b.coops.length)
  assert.equal(chickensData.hens, 4)
  // Wrong answers get W3's lines, per coop.
  let st = minigames['birds-chickens'].create({ level: 1, random: () => 0.5 })
  assert.equal(st.id, 'chickens')
  input(st, 'who', 'keeper')
  input(st, 'coop', 'r')
  input(st, 'accuse')
  assert.equal(st.reply, b.wrong.culprit[0][1])
  input(st, 'who', 'rival')
  input(st, 'coop', 'b')
  input(st, 'accuse')
  assert.equal(st.reply, b.wrong.basket[0][1])
  assert.equal(st.status, 'play')
  st = minigames['birds-chickens'].create({ level: 1, random: () => 0.5 })
  input(st, 'who', 'rival')
  input(st, 'coop', 'l')
  input(st, 'accuse')
  assert.equal(st.reply, b.wrong.left[0][1])
  // The right answer wins the naming step; the feeding is its own step after the ruling.
  st = minigames['birds-chickens'].create({ level: 1, random: () => 0.3 })
  input(st, 'who', 'rival')
  input(st, 'coop', 'r')
  input(st, 'accuse')
  assert.equal(st.status, 'won')
  assert.equal(st.phase, 'think')
  // The feeding: the four starved birds of the right-hand coop, and three fed ones from the left.
  st = minigames['birds-feed'].create({ level: 1, random: () => 0.3 })
  assert.equal(st.phase, 'feed')
  assert.equal(st.hens.filter((h) => h.hungry).length, 4)
  assert.equal(st.hens.filter((h) => !h.hungry).length, 3)
  assert.equal(feedChickens(st).status, 'won')
  // W4's own data still works (wrong.coop as one line).
  const own = create('chickens', { random: () => 0.4 })
  input(own, 'who', own.answer.feeder)
  input(own, 'coop', 'B')
  input(own, 'accuse')
  assert.equal(own.reply, own.data.wrong.coop)
})

test('the rite uses the Lemuria words from the slice text', () => {
  const st = minigames['beans-rite'].create({ level: 9, random: () => 0.5 })
  assert.equal(st.id, 'rite')
  assert.deepEqual(st.data.words, riteData.words)
  assert.match(st.data.words[0], /These I send/)
  assert.equal(st.data.rounds, 9)
})

test('The Birds Will Not Be Hurried, start to finish: Pietas unlocked, Vow to Jupiter, the soft coin', () => {
  const s = afterMorningCall()
  assert.ok(!skillOpen(s, 'Pietas'))
  assert.ok(Q.available(s).some((q) => q.id === 'birds'))
  assert.ok(Q.start(s, 'birds'))
  const gold = s.gold
  for (const st of birds.steps) {
    assert.equal(Q.current(s, 'birds').id, st.id)
    if (st.type === 'minigame') assert.equal(Q.advance(s, 'birds', {}).ok, false, 'a game must be won')
    const r = Q.advance(s, 'birds', st.type === 'minigame' ? won : {})
    assert.ok(r.ok, st.id)
  }
  assert.ok(Q.done(s, 'birds'))
  assert.ok(skillOpen(s, 'Pietas') && isOpen(s, 'pietas'))
  assert.equal(s.xp.Pietas, 1300) // 100 at the augur + 1,200
  assert.equal(level(s.xp.Pietas), 9)
  assert.equal(s.xp.Streetwise, 400) // 100 for the puzzle + 300
  assert.equal(s.xp.Oratory, 300)
  assert.deepEqual(s.vows.known, ['jupiter'])
  assert.equal(s.gold, gold + 60)
  assert.equal(Q.dignitas(s), 2)
  assert.equal(s.calendar, 7)
  assert.equal(s.flags['dolphin-soft-coin'], true)
  assert.match(birds.hook, /softer than it should/)
  assert.equal(blocked(s, 'jupiter'), '', 'Pietas 9 is enough for the Vow to Jupiter')
  const pages = Q.commentarii(s)
  const page = pages.find((p) => p.id === 'birds') // after the opening's pages (prologue, morning-call)
  assert.ok(page)
  assert.match(page.text, /four starved chickens/)
  // The vow card shows W3's words.
  const vow = birds.steps.find((x) => x.id === 'vow')
  assert.equal(vow.type, 'card')
  assert.ok(vow.text.includes(text.birds.vow.words))
})

test('Nine Black Beans: bread, the optional vow, the Lemures, the reading in the Commentarii, no calendar move', () => {
  const s = afterMorningCall()
  Q.complete(s, 'birds')
  assert.ok(!Q.available(s).some((q) => q.id === 'beans'), 'needs The Open Door')
  s.quests['open-door'] = { at: 9, done: true }
  s.calendar = 19
  s.gold = 5
  assert.ok(Q.available(s).some((q) => q.id === 'beans'))
  assert.ok(Q.start(s, 'beans'))
  const bread = s.bag.bread || 0
  const go = (result = {}) => assert.ok(Q.advance(s, 'beans', result).ok, Q.current(s, 'beans')?.id)
  go() // the page out of order
  go() // Minucius asks
  go() // the rite explained
  assert.equal(Q.current(s, 'beans').id, 'rite')
  const pietas = s.xp.Pietas
  go(won)
  assert.equal(s.xp.Pietas, pietas + 300)
  go() // lamps; the household's bread
  assert.equal(s.bag.bread, bread + 2)
  // The shrine: the vow is made through vows.js make() for one denarius.
  const step = Q.current(s, 'beans')
  assert.equal(step.id, 'vow')
  assert.deepEqual(step.options.map((o) => o.id), ['jupiter', 'carna', 'none'])
  const before = money(s)
  assert.ok(make(s, 'jupiter', 'coin'))
  assert.equal(money(s), before - 16)
  go({ choice: 'jupiter' })
  assert.equal(s.vows.active, 'jupiter')
  assert.equal(Q.current(s, 'beans').type, 'boss')
  assert.equal(Q.advance(s, 'beans', { status: 'lost' }).ok, false, 'a loss retries from the boss step')
  go(won)
  go({ choice: 'plain' })
  assert.ok(Q.done(s, 'beans'))
  assert.equal(reading(s), 'plain')
  assert.equal(s.flags['lemures-reading'], 'plain')
  assert.equal(s.calendar, 19, 'a recollection never moves the story date')
  assert.ok(s.papers.includes(ledger))
  const page = Q.commentarii(s).find((p) => p.id === 'beans')
  assert.equal(page.recollection, true)
  assert.ok(page.text.startsWith(text.beans.readings.options[1].entry))
  assert.ok(page.text.endsWith(text.beans.close))
  // The other reading writes the other page.
  s.quests.beans.flags.reading = 'pious'
  assert.ok(Q.commentarii(s).find((p) => p.id === 'beans').text.startsWith(text.beans.readings.options[0].entry))
})

test('advised combat 8: the slice player with no side play is below it', () => {
  const s = fresh()
  s.xp.Brawling = 180 // level 4
  s.xp.Pietas = 1300
  assert.ok(combatLevel(s) < beans.advised)
  assert.match(beans.advice, /Salt quay/)
})

test('Lemures vow adapter: vows.js modifiers in the shape lemures-data expects', () => {
  const s = fresh()
  s.unlocks = ['pietas']
  s.xp.Pietas = 1300
  s.vows = { known: ['jupiter', 'carna'] }
  const mods = lemuresVowMods(s)
  assert.deepEqual(mods({ vow: null }), { drainMul: 1, accMul: 1 })
  assert.deepEqual(mods({ vow: 'jupiter' }), { drainMul: L.vows.jupiter.drainMul, accMul: L.vows.jupiter.accMul })
  assert.deepEqual(mods({ vow: 'carna' }), { drainMul: L.vows.carna.drainMul, accMul: L.vows.carna.accMul })
  assert.deepEqual(mods({ vow: 'jupiter', lapsed: true }), { drainMul: 1, accMul: 1 })
  // The fight's obligation report breaks the vow in vows.js: Favour down, amends owed.
  s.gold = 10
  make(s, 'jupiter', 'coin')
  assert.equal(beginFight(s).event({ t: 0, ...breaks.jupiter }), 'broken')
  assert.equal(s.vows.active, undefined)
  assert.deepEqual(s.vows.owed, ['jupiter'])
  // A kept vow: +2 Favour and used up.
  s.vows.owed = []
  delete s.vows.owed
  make(s, 'jupiter', 'coin')
  assert.equal(endFight(s, beginFight(s)), 'kept')
  assert.equal(s.vows.active, undefined)
  // A whole simulated fight with the adapter (the bare object W2 passed would throw).
  make(s, 'jupiter', 'coin')
  const typical = { accuracy: 32, defence: 37, hit: 7, speed: 3, reach: 1.6, block: 9, max: 26 }
  const r = simulate({ hero: typical, strike, seed: 5, pietas: 9, vow: 'jupiter', vowMods: lemuresVowMods(s) })
  assert.equal(r.won, true)
  assert.deepEqual(vowModifiers(s).accuracy, 1.05)
})
