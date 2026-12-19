// M1 W6a: the opening and Ink and Wax 1.1–1.3 through the engine (no DOM), the
// mini-games fed from the slice text, the story gates they open, and the city
// mood's density factor (traffic thinned to 35% in flight and restored).
import test from 'node:test'
import assert from 'node:assert/strict'
import * as Q from '../quests.js'
import { quests as registry } from '../quests/index.js'
import { quests as ink, salutatio, letterCopy, decreeCopy, treasuryCount } from '../quests/ink-and-wax.js'
import { papers } from '../registry.js'
import { newJourney, lessons, flaviaLesson, lessonLine } from '../tutorial.js'
import { isOpen } from '../gates.js'
import { cityMood, stallOpen } from '../city-mood.js'
import { level } from '../xp.js'
import { create, input, tick } from '../slice-games.js'
import { network, traffic, CAPS } from '../traffic.js'
import { onDuty, shopShut, calmSpawn, spawnRivals } from '../ink-view.js'
import { shops } from '../world.js'
import { text } from '../quests/text-slice.js'
const seeded = (a = 1) => () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const ids = ['prologue', 'morning-call', 'seven-copies', 'rubicon', 'open-door']
// Play one quest to the end through the engine, winning every game and taking the first option.
function play(s, id, pick = {}) {
  assert.ok(Q.start(s, id) || Q.started(s, id), id + ' starts: ' + Q.missing(s, registry[id]).map((m) => m.text))
  for (let guard = 0; guard < 40 && !Q.done(s, id); guard++) {
    const st = Q.current(s, id)
    const r = Q.advance(s, id, st.type === 'choose' ? { choice: pick[st.id] || st.options[0].id } : { status: 'won' })
    assert.ok(r.ok, id + ' step ' + st.id)
  }
  assert.ok(Q.done(s, id))
}
// What W6b's birds pays (PROGRESSION.md), for a save that skips it.
function birds(s) {
  s.quests.birds = { at: 1, done: true }
  s.xp.Pietas += 1300
  s.xp.Streetwise += 400
  s.xp.Oratory += 300
  ;(s.unlocks ??= []).push('pietas')
}

test('the slice quests are registered in order with the agreed ids and requirements', () => {
  for (const id of ids) assert.ok(registry[id], id)
  assert.deepEqual(ink.map((q) => q.id), ids)
  assert.deepEqual(registry['seven-copies'].requires, { quests: ['birds'], skills: { Scribing: 5 } })
  assert.deepEqual(registry['open-door'].requires, { quests: ['rubicon'], skills: { Streetwise: 8 } })
  assert.deepEqual(registry.rubicon.rewards.unlocks, ['feud'])
  assert.deepEqual(registry['open-door'].rewards.unlocks, ['grain', 'aerarium'])
  for (const p of ['letter', 'rent-receipt', 'decree', 'ledger-leaf', 'count-tally']) assert.ok(papers[p]?.text, p)
})

test('a new journey plays the opening through The Open Door: calendar, gates, mood, rewards', () => {
  const s = newJourney()
  delete s.intro // the lessons are covered by tutorial.test.js
  assert.equal(Q.nextBest(s).id, 'prologue')
  assert.ok(!isOpen(s, 'feud') && !isOpen(s, 'grain'))
  play(s, 'prologue')
  assert.equal(s.calendar, 5)
  play(s, 'morning-call', { door: 'letter' })
  assert.equal(s.calendar, 6)
  assert.deepEqual(s.papers, ['letter', 'rent-receipt'])
  assert.ok(level(s.xp.Scribing) >= 5, 'Scribing 5 for Seven Copies: ' + s.xp.Scribing)
  assert.equal(Q.nextBest(s)?.id, 'birds') // The Hearth's Birds comes next (quests/hearth.js)
  birds(s)
  play(s, 'seven-copies', { tribunes: 'silent' })
  assert.equal(s.flags.tribunes, 'silent')
  assert.equal(s.rep.caesarian, 55)
  assert.equal(s.calendar, 7)
  // News from the Rubicon: the flight starts as the rider speaks, The Feud opens at the end.
  assert.equal(cityMood(s).id, 'normal')
  Q.start(s, 'rubicon')
  Q.advance(s, 'rubicon', {})
  Q.advance(s, 'rubicon', {})
  assert.equal(cityMood(s).id, 'flight')
  assert.ok(!isOpen(s, 'feud'))
  play(s, 'rubicon')
  assert.ok(isOpen(s, 'feud') && !isOpen(s, 'grain'))
  assert.equal(s.calendar, 14)
  assert.ok(level(s.xp.Streetwise) >= 8, 'Streetwise 8 for The Open Door: ' + s.xp.Streetwise)
  const before = { ...s.xp }
  play(s, 'open-door', { crew: 'brawling' })
  assert.equal(s.quests['open-door'].flags.crew, 'brawling')
  assert.equal(s.flags.gang, 'brawling')
  assert.equal(s.flags.title, 'junior-scriba')
  assert.equal(s.xp.Scribing - before.Scribing, 700 + 100)
  assert.equal(s.xp.Streetwise - before.Streetwise, 600 + 150)
  assert.ok(isOpen(s, 'grain') && isOpen(s, 'aerarium'))
  assert.equal(cityMood(s).id, 'normal')
  assert.equal(s.calendar, 19)
  assert.equal(s.dignitas, 1 + 1 + 2)
  // The Birds (quests/hearth.js) falls at dawn on 7 Jan, between The Morning Call and Seven Copies.
  assert.deepEqual(Q.commentarii(s).map((p) => p.id), ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'open-door'])
  assert.match(Q.commentarii(s).find((p) => p.id === 'open-door').text, /counted/)
})

test('the First Day keeps its thirteen lessons with the prologue’s words, and Flavia gives no grain story', () => {
  assert.equal(lessons.length, 13)
  assert.equal(lessons[0][1], text.prologue.lessons.walk.hint)
  assert.match(flaviaLesson.lines[0], /Twelve letters/)
  assert.equal(flaviaLesson.who.length, flaviaLesson.lines.length)
  assert.ok(!flaviaLesson.lines.join(' ').match(/grain/i))
  assert.deepEqual(lessonLine('subura'), ['Gaius', text.prologue.lessons.subura.say[1]])
  assert.equal(lessonLine('walk')[0], '')
  // The prologue's letter waits for the lessons to end.
  assert.equal(registry.prologue.steps.at(-1).wait, 'intro')
})

test('the mini-games are winnable on the slice’s data', () => {
  // Salutatio: everyone to their room, then the letter.
  let st = create('salutatio', { random: seeded(2), data: salutatio })
  assert.equal(st.groups.length, 5)
  while (st.phase === 'sort') input(st, 'assign', st.callers[st.sel].group)
  assert.equal(st.misses, 0)
  input(st, 'choose', st.options.findIndex((o) => o.ok))
  assert.equal(st.status, 'won')
  // The letter's last line is in the other hand.
  st = create('copy', { data: letterCopy })
  assert.equal(st.odd, 4)
  input(st, 'notice', 4)
  assert.ok(st.noticed)
  assert.equal(create('copy', { data: decreeCopy }).odd, -1)
  // The count: five lines by hand, two given, two short.
  st = create('count', { random: seeded(3), level: 6, data: treasuryCount })
  assert.equal(st.need, 2)
  assert.equal(st.lines.filter((l) => l.given).length, 2)
  for (const [i, l] of st.lines.entries()) {
    if (l.given) continue
    input(st, 'open', i)
    l.items.forEach((it, j) => {
      input(st, 'trim')
      st.glow = j
      st.glowT = 1
      input(st, 'mark', j)
    })
    input(st, 'enter')
  }
  assert.equal(st.phase, 'check')
  for (const id of ['gold', 'sacks']) input(st, 'confirm', st.lines.findIndex((l) => l.id === id))
  assert.equal(st.status, 'won')
  tick(st, 0.1)
})

test('city mood: who is out, which shops shut, and traffic at 35% in flight, restored after', () => {
  const s = newJourney()
  assert.ok(!onDuty(s, 'levy') && !onDuty(s, 'mettius') && onDuty(s, 'hilarus'))
  const item = shops.filter((q) => q.item)
  assert.ok(item.every((q) => !shopShut(s, q)))
  s.flags['rubicon-news'] = true
  assert.ok(onDuty(s, 'levy') && onDuty(s, 'gellia'))
  const shut = item.filter((q) => shopShut(s, q)).length
  assert.ok(Math.abs(shut / item.length - 2 / 3) < 0.05, shut + ' of ' + item.length)
  assert.ok(stallOpen(cityMood(s), 0) && !stallOpen(cityMood(s), 1))
  s.quests['open-door'] = { at: 99, done: true }
  assert.ok(!onDuty(s, 'levy') && !item.some((q) => shopShut(s, q)))
  // Traffic: the same street, seed and hour; flight wants 35% of normal, then recovers.
  const net = network()
  const sim = traffic({ net, caps: CAPS.desktop, rand: seeded(7) })
  const p = { x: 70, z: 22 },
    run = (n) => {
      for (let i = 0; i < n; i++) sim.step(1 / 30, p, { hour: 11 })
      return sim.stats()
    }
  const normal = run(300)
  sim.density = cityMood({ flags: { 'rubicon-news': true } }).traffic
  const flight = run(60)
  assert.ok(normal.want.foot > 10, JSON.stringify(normal))
  assert.ok(Math.abs(flight.want.foot - normal.want.foot * 0.35) <= 1.5, JSON.stringify([normal.want, flight.want]))
  assert.ok(flight.foot <= flight.want.foot + 1, 'the surplus goes indoors at once: ' + flight.foot)
  sim.density = 1
  const back = run(600)
  assert.equal(back.want.foot, normal.want.foot)
  assert.ok(back.foot > flight.foot * 2, 'the street refills: ' + back.foot)
})

test('the street rivals by the spawn keep away until the First Day’s fight lesson', () => {
  assert.equal(spawnRivals.length, 4)
  const s = newJourney()
  assert.ok(calmSpawn(s))
  s.intro = 3 // the fight lesson: the cutpurse is wanted
  assert.ok(!calmSpawn(s))
  delete s.intro
  assert.ok(!calmSpawn(s))
  const old = { ...newJourney({ legacy: true }) }
  delete old.intro
  assert.ok(!calmSpawn(old))
})
