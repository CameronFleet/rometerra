// Bouts: the rules, the record and what the bots say about them (bout.js, bout-record.js, bout-sim.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createBout, boutTick, boutSend, foeOf, man, match, isRound, decide, giveUp, mood, CROWD, STYLES, WAYS, WORTH, TURN_SAY, deeds, worn, onSand } from '../bout.js'
import { settle, sand, purse, seen, again, wins, palms, xpFor, baseFor, bonusFor, over, owed } from '../bout-record.js'
import { many, play, blind, fairHour, BLIND } from './bout-sim.js'
import { fresh, restore } from '../game.js'
import { quests } from '../quests/sand.js'
import { nextBest, available, start } from '../quests.js'
import { lookOf, kitOf, busy, busyWith } from '../presence.js'
import { xpFor as xpAt } from '../xp.js'
import { equipment } from '../kit.js'

test('each kit beats one and loses to one; the lent kit is real kit', () => {
  for (const a of Object.keys(STYLES)) {
    assert.equal(match(a, a), 'even')
    assert.deepEqual(Object.keys(STYLES).map((b) => match(a, b)).sort(), ['bad', 'even', 'good'])
    for (const k of Object.values(STYLES[a].kit)) assert.ok(equipment[k], a + ' ' + k)
  }
})
test('a man has a front: straight at him is not behind him', () => {
  const f = { x: 0, z: 0, yaw: 0 }
  assert.equal(isRound(f, { x: 0, z: 2 }), false)
  assert.equal(isRound(f, { x: 0, z: -2 }), true)
})
const bout = (o = {}) => createBout({ man: man('segomar', 'Segomar', 'gaul'), style: 'samnite', centre: { x: 0, z: 0 }, spot: { x: 0, z: -2 }, random: () => 0.5, ...o })
test('a salute counts only while he is off balance, and once', () => {
  const b = bout(), me = { x: 0, z: 0 }
  boutTick(b, 0, me)
  assert.ok(!boutSend(b, { t: 'salute' }))
  const f = foeOf(b)
  f.open = b.q.t + 2000
  const was = b.crowd
  assert.ok(boutSend(b, { t: 'salute' }))
  assert.ok(b.crowd > was)
  assert.ok(!boutSend(b, { t: 'salute' }))
})
test('at the finger he chooses; nobody dies', () => {
  for (const [crowd, hp, stand, want] of [[60, 70, true, 'stood'], [60, 70, false, 'won'], [90, 20, true, 'both'], [90, 70, true, 'stood'], [90, 20, false, 'won']]) {
    const b = bout(), me = { x: 0, z: 0 }
    boutTick(b, 0, me)
    b.q.status = 'finger'
    b.crowd = crowd
    b.q.you.hp = hp
    decide(b, stand)
    boutTick(b, 0, me)
    assert.equal(b.result, want, [crowd, hp, stand].join())
    assert.ok(foeOf(b).hp > 0)
  }
  const b = bout()
  boutTick(b, 0, { x: 0, z: 0 })
  b.crowd = CROWD.side + 1
  giveUp(b)
  assert.equal(b.result, 'feet')
  assert.equal(mood(100), 3)
  assert.ok(onSand(0, 0) && !onSand(0, 18))
})
test('the numbers: a choice of kit matters, a salute is sometimes right, a poor player wins the first one', () => {
  const n = 24, kinds = { good: [], even: [], bad: [] }, secs = []
  for (const style of Object.keys(STYLES)) for (const foe of Object.keys(STYLES)) {
    const t = many('fair', { style, foe }, n)
    kinds[match(style, foe)].push(t.won)
    secs.push(t.secs)
  }
  const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length
  assert.ok(mean(kinds.good) > mean(kinds.bad) + 8 && mean(kinds.good) < 92 && mean(kinds.bad) > 25, JSON.stringify(kinds))
  assert.ok(mean(secs) > 80 && mean(secs) < 150, 'secs ' + mean(secs))
  const even = { style: 'gaul', foe: 'gaul' }
  const some = many('fair', even, n), never = many('fair, never salutes', even, n), always = many('fair, always salutes', even, n)
  assert.ok(some.pay > never.pay, 'saluting pays')
  assert.ok(always.won < never.won, 'and costs')
  assert.ok(many('poor', { style: 'samnite', foe: 'gaul', grade: 0.7, bite: 0.075, slow: 1.2, patient: true }, n).won >= 70)
})
test('purse and record: a new man pays more than the same one again', () => {
  const s = fresh()
  const one = settle(s, { id: 'segomar', result: 'won', crowd: 60, base: 10, match: 'even' })
  const two = settle(s, { id: 'segomar', result: 'won', crowd: 60, base: 10, match: 'even' })
  assert.ok(two.asses < one.asses && two.xp < one.xp && two.asses > 0)
  assert.equal(again(s, 'segomar'), 2)
  settle(s, { id: 'bis', result: 'both', crowd: 95, base: 10, match: 'bad' })
  assert.equal(wins(s), 3)
  assert.equal(palms(s), 1)
  // Standing men are paid for the crowd, never more than a win; a beaten man for what he did.
  for (const crowd of [0, 50, 100]) for (const r of ['stood', 'both']) assert.ok(purse({ result: r, crowd, base: 100, match: 'even' }) < purse({ result: 'won', crowd, base: 100, match: 'even' }))
  assert.equal(purse({ result: 'door', crowd: 100, base: 100, match: 'even', deeds: 50 }), 0)
  assert.equal(purse({ result: 'feet', crowd: 100, base: 100, match: 'even', deeds: 0 }), 0)
  assert.ok(purse({ result: 'feet', crowd: 100, base: 100, match: 'even', deeds: 50, share: 1 }) <= 78)
  assert.ok(xpFor(5, { result: 'won', crowd: 60 }) > 0)
  assert.equal(xpFor(5, { result: 'door', crowd: 24, share: 0 }), 0)
  assert.ok(xpFor(5, { result: 'feet', crowd: 60, share: 0.8 }) < xpFor(5, { result: 'won', crowd: 60 }))
  // Kept by a save, and rubbish in it is put right rather than refused.
  const back = restore(JSON.stringify(s), null)
  assert.deepEqual(back.games, s.games)
  for (const bad of [5, 'x', [], { sand: 4 }, { sand: { men: 3, bouts: -1, last: 'q' } }]) {
    const r = restore(JSON.stringify({ ...s, games: bad }), null)
    assert.ok(r)
    assert.ok(seen(r).bouts >= 0 && wins(r) >= 0)
    sand(r)
  }
})
test('once ever: the first win over each man, and each step up; a run is broken by a loss, never by days', () => {
  const s = fresh(), go = (id, result) => settle(s, { id, result, crowd: 50, base: 16, match: 'even', bonus: 6 })
  s.gold = s.asses = 0
  assert.equal(go('bis', 'feet').bonus, 0)
  assert.ok(owed(s, 'bis'))
  assert.equal(go('bis', 'won').bonus, 6)
  assert.ok(!owed(s, 'bis') && owed(s, 'segomar'))
  assert.equal(go('bis', 'stood').bonus, 0)
  const third = go('segomar', 'won') // the first over him, and the third win: a step up
  assert.deepEqual([third.bonus, third.up, third.run], [12, 1, 3])
  assert.equal(go('bis', 'won').over, 3)
  assert.equal(over(s, 'segomar'), 1)
  go('bis', 'door')
  assert.equal(over(s, 'bis'), 0)
  assert.equal(go('bis', 'won').bonus, 0)
  assert.equal(seen(s).best, 4)
  assert.ok(Number.isInteger(s.gold) && s.asses >= 0 && s.asses < 16)
  // Nothing in the rules or the record looks at a clock.
  for (const f of ['bout-record.js', 'bout.js']) assert.ok(!/Date|performance\.now/.test(readFileSync(new URL('../' + f, import.meta.url), 'utf8')), f)
})
test('nobody wins without looking', () => {
  const fair = fairHour(10)
  for (const k of Object.keys(BLIND)) {
    const t = blind(k, 40)
    if (process.env.SHOW) console.log(k, JSON.stringify(t.men), t.hour.toFixed(1), 'of', fair.toFixed(1))
    assert.ok(t.worst <= 5, k + ' beats ' + t.at + ' ' + t.worst + '%')
    assert.ok(t.hour <= fair * 0.25, k + ' earns ' + t.hour + ' of ' + fair)
  }
})
test('each man changes once, at half health', () => {
  for (const style of Object.keys(STYLES)) {
    const b = bout({ man: man('x', 'X', style) }), me = { x: 0, z: 0 }, f = foeOf(b), was = f.moves.slice()
    boutTick(b, 0, me)
    f.hp = f.max * 0.45
    let turns = 0
    for (let i = 0; i < 100 && b.q.status === 'play'; i++) { b.q.you.hp = b.q.you.max; boutSend(b, { t: 'fight', k: f.id }); turns += boutTick(b, 50, me).filter((e) => e.type === 'phase').length }
    assert.equal(turns, 1, style)
    assert.ok(TURN_SAY[style] && !WAYS[style].later.every((k) => was.includes(k)), style)
  }
})
test('an hour of nothing but bouts stays inside the rates (docs/PROGRESSION.md, economy.csv: rivals)', () => {
  // The good bot, round and round the three men with the kit that suits, 15 s of bill, walk and card each time.
  const kit = { segomar: ['samnite', 'gaul'], rusticus: ['thracian', 'samnite'], bis: ['gaul', 'thracian'] }
  for (const [lv, xpMax, dMax] of [[5, 2500, 60], [15, 4500, 300], [30, 7000, 600], [45, 10000, 600]]) {
    const s = fresh(), at = xpAt(lv)
    s.gold = s.asses = 0
    let t = 0, xp = 0, n = 0
    while (t < 3600) {
      s.xp.Brawling = at
      const id = Object.keys(kit)[n % 3], [style, foe] = kit[id], r = play('good', { seed: ++n, style, foe })
      t += r.secs + 15
      xp += settle(s, { id, result: r.b.result, crowd: r.crowd, base: baseFor(lv), match: match(style, foe), share: worn(r.b), deeds: deeds(r.b), worth: WORTH[foe], bonus: bonusFor(lv) }).xp
    }
    if (process.env.SHOW) console.log('level', lv, n, 'bouts', xp, 'XP', s.gold, 'd')
    assert.ok(xp <= xpMax && xp > xpMax * 0.7, lv + ': ' + xp + ' XP')
    assert.ok(s.gold <= dMax, lv + ': ' + s.gold + ' d')
  }
})
test('the quest is there to be asked for, never pushed', () => {
  const s = fresh()
  s.quests = { prologue: { at: 9, done: true } }
  s.calendar = 7
  const q = quests[0]
  assert.ok(!available(s).some((x) => x.id === q.id), 'Brawling 5 first')
  s.xp.Brawling = xpAt(5)
  assert.ok(available(s).some((x) => x.id === q.id))
  assert.notEqual(nextBest(s)?.id, q.id)
  const day = s.calendar
  start(s, q.id)
  assert.equal(s.calendar, day)
})
test('others see "in a bout"; an older game skips the word', () => {
  const s = fresh()
  busy.word = 'inabout'
  try {
    const l = lookOf(s)
    assert.ok(l.length <= 10 && l.every((k) => /^[a-z]{2,12}$/.test(k)))
    assert.equal(busyWith(l), 'in a bout')
    assert.ok(!Object.values(kitOf(l)).includes('inabout'))
  } finally {
    busy.word = ''
  }
  assert.equal(busyWith(lookOf(s)), '')
})
