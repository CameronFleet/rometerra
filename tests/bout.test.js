import { sourcePath } from '../tools/source.js'
// Bouts: the rules, the record and what the bots say about them (bout.js, bout-record.js, bout-sim.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createBout, boutTick, boutSend, foeOf, man, match, isRound, decide, giveUp, mood, CROWD, STYLES, WAYS, WORTH, TURN_SAY, deeds, worn, onSand } from '../src/arena/bout.js'
import { settle, amend, sand, purse, seen, again, wins, palms, xpFor, baseFor, bonusFor, over, owed } from '../src/arena/bout-record.js'
import { many, play, blind, fairHour, BLIND } from './bout-sim.js'
import { text } from '../quests/text-sand.js'
import { fresh, restore } from '../src/game/game.js'
import { quests } from '../quests/sand.js'
import { nextBest, available, start } from '../src/quests/quests.js'
import { lookOf, kitOf, busy, busyWith } from '../src/network/presence.js'
import { xpFor as xpAt } from '../src/player/xp.js'
import { equipment } from '../src/player/kit.js'

const THREE = ['samnite', 'gaul', 'thracian'] // (the types: bout-types.test.js)

test('each kit beats one and loses to one; the lent kit is real kit', () => {
  for (const a of Object.keys(STYLES)) {
    assert.equal(match(a, a), 'even')
    assert.deepEqual(Object.keys(STYLES).map((b) => match(a, b)).filter((m) => m !== 'even').sort(), ['bad', 'good'])
    assert.deepEqual([text.types[a].beats, text.types[a].fears], [STYLES[a].beats, STYLES[a].loses]) // the card says the same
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
  for (const style of THREE) for (const foe of THREE) {
    const t = many('fair', { style, foe }, n)
    kinds[match(style, foe)].push(t.won)
    secs.push(t.secs)
  }
  const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length
  assert.ok(mean(kinds.good) > mean(kinds.bad) + 8 && mean(kinds.good) < 92 && mean(kinds.bad) > 25, JSON.stringify(kinds))
  assert.ok(mean(secs) > 60 && mean(secs) < 90, 'secs ' + mean(secs))
  const even = { style: 'gaul', foe: 'gaul' }
  const some = many('fair', even, n), never = many('fair, never salutes', even, n), always = many('fair, always salutes', even, n)
  assert.ok(always.won < never.won, 'saluting costs')
  assert.ok(many('good', even, n).pay > many('hitter', even, n).pay * 1.2, 'and pays the man who can afford it')
  assert.ok(many('poor', { style: 'samnite', foe: 'gaul', grade: 0.7, bite: 0.12, slow: 1.2, patient: true }, n).won >= 70)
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
  for (const crowd of [0, 50, 100]) for (const r of ['stood', 'both']) assert.ok(purse({ result: r, crowd, base: 100, match: 'even' }) <= purse({ result: 'won', crowd, base: 100, match: 'even' }))
  // The crowd decides: a quarter, a half, the whole, more than half as much again.
  assert.deepEqual([10, 40, 60, 100].map((crowd) => purse({ result: 'won', crowd, base: 100, match: 'even' })), [25, 50, 100, 160])
  assert.equal(purse({ result: 'door', crowd: 100, base: 100, match: 'even', deeds: 50 }), 0)
  assert.equal(purse({ result: 'feet', crowd: 100, base: 100, match: 'even', deeds: 0 }), 0)
  assert.ok(purse({ result: 'feet', crowd: 100, base: 100, match: 'even', deeds: 50, share: 1 }) <= 80)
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
  for (const f of ['bout-record.js', 'bout.js']) assert.ok(!/Date|performance\.now/.test(readFileSync(new URL('../' + sourcePath(f), import.meta.url), 'utf8')), f)
})
test('nobody wins without looking', () => {
  const fair = fairHour(10)
  for (const k of Object.keys(BLIND)) {
    const t = blind(k, 40)
    if (process.env.SHOW) console.log(k, JSON.stringify(t.men), t.hour.toFixed(1), 'of', fair.toFixed(1))
    if (/his man/.test(k)) assert.ok(t.pair <= 3, k + ' ' + t.pair)
    assert.ok(t.worst <= 5, k + ' beats ' + t.at + ' ' + t.worst + '%')
    assert.ok(t.hour <= fair * 0.25, k + ' earns ' + t.hour + ' of ' + fair)
  }
})
test('each man changes once, at half health', () => {
  for (const style of THREE) {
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
  // Round and round the men with the kit that suits (the net man too, from level 15). A person gets through about 15 an hour: the walk in, the bout, the
  // finger, the card and the bill are some four minutes. The bonuses are once ever and stand apart from the hour.
  const kit = { segomar: ['samnite', 'gaul'], rusticus: ['thracian', 'samnite'], bis: ['gaul', 'thracian'], florus: ['samnite', 'retiarius'] }, HOURS = 6
  for (const [lv, xpMax, dMax] of [[5, 2500, 60], [15, 4500, 300], [30, 7000, 600], [45, 10000, 600]]) {
    const out = {}
    for (const bot of ['fair', 'good']) {
      const s = fresh(), at = xpAt(lv)
      s.gold = s.asses = 0
      let xp = 0
      for (let n = 0; n < 15 * HOURS; n++) {
        s.xp.Brawling = at
        const id = Object.keys(kit)[n % (lv < 15 ? 3 : 4)], [style, foe] = kit[id], r = play(bot, { seed: n + 1, style, foe })
        xp += settle(s, { id, result: r.b.result, crowd: r.crowd, base: baseFor(lv), match: match(style, foe), share: worn(r.b), deeds: deeds(r.b), worth: WORTH[foe] }).xp
      }
      out[bot] = [xp / HOURS, (s.gold + s.asses / 16) / HOURS]
    }
    if (process.env.SHOW) console.log('level', lv, JSON.stringify(out))
    assert.ok(out.good[0] <= xpMax && out.good[0] > xpMax * 0.8, lv + ': ' + out.good[0] + ' XP')
    assert.ok(out.fair[1] <= dMax, lv + ': ' + out.fair[1] + ' d')
    // A win over a man fought lately, with the crowd on his side, is a fifteenth of that hour or near it.
    const again = purse({ result: 'won', crowd: 60, base: baseFor(lv), match: 'even', again: 1 }) / 16
    assert.ok(again > (dMax / 15) * 0.6, lv + ': ' + again)
    if (process.env.SHOW) console.log('  a repeat win', again, 'bonus', bonusFor(lv))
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
test('the win is written down when the finger goes up; his answer only moves it to its column', () => {
  for (const [result, row] of [['stood', [0, 0, 1, 0]], ['won', [1, 0, 0, 0]], ['both', [0, 0, 0, 1]]]) {
    const s = fresh()
    settle(s, { id: 'bis', result: 'stood', crowd: 60, base: 16, match: 'even' })
    const had = [s.gold, s.asses]
    amend(s, result, 'bis')
    assert.deepEqual(seen(s).men.bis, row)
    assert.deepEqual([s.gold, s.asses, seen(s).run], [...had, 1])
  }
})
test('a man who dodges and hits is never bored at; one who does nothing is warned, then taken off', () => {
  for (const style of THREE) for (const foe of THREE) for (let seed = 1; seed < 9; seed++) {
    const r = play('hitter', { style, foe, seed })
    assert.ok(r.crowd >= CROWD.side, style + ' v ' + foe + ' ' + r.crowd)
  }
  const b = bout(), me = { x: 0, z: 14 }, at = {}
  for (let i = 0; i < 4000 && !b.result; i++) {
    foeOf(b).next = 1e9
    b.q.foes[0].cd = 99
    for (const e of boutTick(b, 50, me)) at[e.type] ??= b.q.t
  }
  assert.ok(b.bored && at.over - at.enough >= 8000, JSON.stringify(at))
})
test('staying close and stepping to the nearest clear spot is good play against every man, with every kit', () => {
  for (const style of THREE) for (const foe of THREE) {
    let w = 0, opens = 0, crowd = 0
    for (let seed = 1; seed <= 20; seed++) {
      const r = play('stays close', { style, foe, seed }), who = style + ' v ' + foe + ' ' + seed
      assert.ok(!r.b.bored, who + ' taken off')
      assert.ok(mood(r.crowd) > 0, who + ' crowd ' + r.crowd)
      crowd += r.crowd / 20
      opens += r.q.stats.opens
      w += ['won', 'stood', 'both'].includes(r.b.result)
    }
    assert.ok(w >= 13 && opens >= 100 && crowd >= CROWD.side, style + ' v ' + foe + ': ' + w + ' of 20, openings ' + opens + ', crowd ' + crowd)
  }
})
test('under the long swing is a clean dodge; and nobody does one thing three times running', () => {
  const b = bout(), me = { x: 0, z: 0 }, f = foeOf(b), did = []
  let opens = 0
  for (let i = 0; i < 3000 && !b.result; i++) {
    me.x = f.x
    me.z = f.z + 1.1
    b.q.you.hp = b.q.you.max
    b.q.you.fight = -1
    for (const e of boutTick(b, 50, me)) {
      if (e.type === 'tele' && !e.n) did.push(e.tele.key)
      if (e.type === 'open' && did.at(-1) === 'sweepover') opens++
    }
  }
  assert.ok(opens >= 5, 'openings ' + opens)
  for (let i = 2; i < did.length; i++) assert.ok(did[i] !== did[i - 1] || did[i] !== did[i - 2], did.join(' '))
})
test('nobody is hurt before the first red has shown, and the first opening comes soon', () => {
  for (const style of THREE) for (const foe of THREE) {
    const b = createBout({ man: man('x', 'X', foe), style, centre: { x: 0, z: 0 }, open: () => true, spot: { x: 0, z: -1 } }), me = { x: 0, z: 0.5 }
    let red = 0
    for (let i = 0; i < 400 && !red; i++) {
      me.x = Math.sin(i / 3) * 3 // to and fro past him, his back to him half the time
      for (const e of boutTick(b, 50, me)) if (e.type === 'tele') red = b.q.t
      if (!red) assert.equal(b.q.you.hp, b.q.you.max, style + ' v ' + foe)
    }
    assert.ok(red && red < 6000, 'first red at ' + red)
    let first = 0
    for (let seed = 1; seed <= 30; seed++) first += play('fair', { style, foe, seed }).b.firstOpen / 30
    assert.ok(first < 9000, style + ' v ' + foe + ' first opening ' + first)
  }
})
