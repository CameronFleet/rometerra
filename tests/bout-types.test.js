// The types of gladiator: each one's idea, and what the bots make of them (bout-types.js, bout-sim.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { createBout, boutTick, boutSend, foeOf, man, mood, onSand, wayBack, isRound, paceOf, STYLES, WAYS, TURN_SAY } from '../src/arena/bout.js'
import { BRACE, HELD } from '../src/arena/bout-types.js'
import { ODDS, suits, rather } from '../src/arena/bout-odds.js'
import { isOpen, shapesOf } from '../src/arena/arena.js'
import { lookOf, kitOf, busy, busyWith } from '../src/network/presence.js'
import { settle, seen, sand } from '../src/arena/bout-record.js'
import { fresh, restore } from '../src/game/game.js'
import { text } from '../quests/text-sand.js'
import { typeOf } from '../src/arena/gladiator-kit.js'
import { equipment } from '../src/player/kit.js'
import { play, won, many, mash, BLIND } from './bout-sim.js'

const ALL = Object.keys(STYLES)
const bout = (style, foe = 'gaul', o = {}) => createBout({ man: man('x', 'X', foe), style, centre: { x: 0, z: 0 }, open: (x, z) => onSand(x, z), spot: { x: 0, z: -3 }, random: () => 0.5, ...o })
function until(b, me, stop, each = () => {}) {
  for (let i = 0; i < 1200; i++) {
    each(b, me)
    b.q.you.hp = Math.max(b.q.you.hp, 40)
    const ev = boutTick(b, 50, me)
    if (stop(ev, b)) return ev
  }
  assert.fail('never came')
}
const has = (type) => (ev) => ev.some((e) => e.type === type)
const boom = (ev) => ev.find((e) => e.type === 'boom')

test('murmillo: a tap as the red fills and the shield takes it; one try for each red; too soon is half a shield', () => {
  const cost = {}
  for (const [name, at] of [['none', 0], ['soon', 1200], ['time', 250]]) {
    const b = bout('murmillo'), me = { x: 0, z: 0 }
    foeOf(b).moves = ['longchop']
    until(b, me, has('tele'))
    let tapped = false
    const ev = until(b, me, boom, (b) => { const s = shapesOf(b.q)[0]; if (at && !tapped && s && s.at - b.q.t <= at) { tapped = true; assert.equal(boutSend(b, { t: 'brace' }), name === 'time'); assert.ok(!boutSend(b, { t: 'brace' }), 'the first tap is the only one') } })
    cost[name] = boom(ev).dmg
    const t = b.q.t
    if (name === 'time') assert.ok(boom(ev).held && isOpen(b.q, foeOf(b)), 'held, and he is open'), assert.ok(foeOf(b).open - t > 2700)
    else assert.ok(boom(ev).hit && !isOpen(b.q, foeOf(b)), name)
  }
  assert.ok(cost.time < cost.soon && cost.soon < cost.none && cost.time <= cost.none * HELD * 1.4, JSON.stringify(cost))
  assert.ok(BRACE[1] > BRACE[0] && bout('murmillo', 'gaul', { practised: false }).wall.ms === BRACE[1])
  assert.ok(!boutSend(bout('gaul'), { t: 'brace' }), 'nobody else has it')
})
test('thracian: back in at his side, and a blow from there counts double', () => {
  const b = bout('thracian'), f = foeOf(b)
  f.yaw = 0
  const to = wayBack(b, { x: f.x + 0.4, z: f.z + 4 })
  assert.ok(isRound(f, to) && Math.hypot(to.x - f.x, to.z - f.z) < 1.6)
  const front = wayBack(bout('gaul'), { x: 0, z: 4 })
  assert.deepEqual([front.x, front.z], [foeOf(b).x, foeOf(b).z])
  const mean = (yaw) => { let n = 0, d = 0; for (let s = 1; s < 200; s++) { const b = bout('thracian', 'gaul', { random: () => ((s * 7919 + 31 * n++) % 997) / 997 }), f = foeOf(b); boutTick(b, 0, { x: 0, z: -1.5 }); f.yaw = yaw; f.open = 9e9; d += b.q.strike({ acc: 25, hit: 5.5 }, { def: 0 }, b.q.random, true, f, true).dmg } return d / 199 }
  assert.ok(mean(Math.PI) > mean(0) * 1.7, mean(Math.PI) + ' ' + mean(0))
})
test('secutor: a tap from a distance and he runs into his man; near, or with red under him, it is no charge; every red leaves time to walk', () => {
  const b = bout('secutor'), me = { x: 0, z: 0 }, f = foeOf(b)
  assert.ok(!boutSend(b, { t: 'charge', me: { x: f.x, z: f.z + 2 } }), 'too near')
  f.cd = 99, f.next = 1e9
  me.x = f.x, me.z = f.z + 5
  boutTick(b, 50, me)
  assert.ok(boutSend(b, { t: 'charge', me }))
  assert.ok(!boutSend(b, { t: 'charge', me }), 'once he runs he runs')
  const was = f.hp
  const ev = until(b, me, has('bump'), () => (me.z = Math.max(f.z + 1, me.z - 0.5)))
  assert.ok(ev.find((e) => e.type === 'bump').dmg > 10 && f.hp < was && !b.hunt.till)
  me.z = f.z + 5
  assert.ok(!boutSend(b, { t: 'charge', me }), 'and then he has to get his breath')
  assert.ok(!boutSend(bout('gaul'), { t: 'charge', me: { x: 0, z: 3 } }), 'nobody else has it')
  // Into the red: the blow lands like any other.
  const c = bout('secutor'), at = { x: 0, z: 0 }, g = foeOf(c)
  g.moves = ['longchop']
  until(c, at, has('tele'))
  assert.ok(!boutSend(c, { t: 'charge', me: { x: g.x, z: g.z + 3 } }) || !shapesOf(c.q).some((s) => gap(s, g.x, g.z + 3) < 0), 'not from inside the red')
  for (const foe of ALL) for (let s = 1; s <= 4; s++) { const b = bout('secutor', foe, { random: Math.random }), me = { x: 0, z: 0 }; for (let i = 0; i < 900 && !b.result; i++) { b.q.you.hp = 78; for (const e of boutTick(b, 50, me)) if (e.type === 'tele') assert.ok(e.tele.at - b.q.t - 450 >= 1000, foe + ' ' + e.tele.key + ' ' + (e.tele.at - b.q.t)) } }
})
test('samnite: a blow on the shield, a tap while it flashes, and the man goes back; a tap from habit slips the shield', () => {
  const b = bout('samnite', 'gaul', { random: Math.random }), f = foeOf(b), me = { x: 0, z: 0 }
  until(b, me, (ev) => ev.some((e) => e.type === 'shove' && e.ready), () => { me.x = f.x; me.z = f.z + 1.5; b.q.you.hp = 78 })
  const d = Math.hypot(f.x - me.x, f.z - me.z)
  assert.ok(boutSend(b, { t: 'shove', me }))
  assert.ok(Math.hypot(f.x - me.x, f.z - me.z) > d + 1 && isOpen(b.q, f), 'back, and off balance')
  assert.ok(!boutSend(b, { t: 'shove', me }), 'one shove for one blow')
  f.open = 0, f.wave = null
  b.q.you.fight = 0
  boutSend(b, { t: 'shove', me })
  assert.ok(b.shove.loose > b.q.t, 'out of place')
  // At a man who is open every tap is only a blow: the quest and the spars teach just that.
  const c = bout('samnite'), g = foeOf(c)
  c.q.you.fight = 0, g.open = 9e9
  boutSend(c, { t: 'shove', me })
  assert.equal(c.shove.loose, 0)
  assert.ok(!bout('samnite', 'gaul', { patient: true }).shove && !bout('gaul').shove)
})
test('gaul: hit, step back, and the next blow catches the man walking in; too near there is no room', () => {
  const mean = (d, set) => { let t = 0; for (let s = 1; s < 3000; s++) { const b = bout('gaul', 'thracian', { random: Math.random }), f = foeOf(b); boutTick(b, 0, { x: f.x, z: f.z + d }); if (set) b.gives.set = b.q.t + 500; t += b.q.strike({ acc: 25, hit: 11.5 }, { def: 0 }, b.q.random, true, f, false).dmg } return t / 2999 }
  assert.ok(mean(2.6, true) > mean(2.6) * 1.6 && mean(2.6) > mean(1.2) * 1.2, [mean(2.6, true), mean(2.6), mean(1.2)] + '')
  const b = bout('gaul'), f = foeOf(b), me = { x: 0, z: 0 }
  f.next = 1e9
  until(b, me, (ev) => ev.some((e) => e.type === 'fx' && e.from === -1), () => { b.q.you.fight = 0; me.x = f.x; me.z = f.z + 1.7 })
  me.z = f.z + 2.4
  assert.ok(boutTick(b, 50, me).some((e) => e.type === 'ready') && !b.q.back, 'ready again, and nobody strikes him from behind for it')
  me.z = f.z + 1.7, boutTick(b, 50, me), (me.z = f.z + 2.4)
  assert.ok(!boutTick(b, 50, me).some((e) => e.type === 'ready') || b.gives.used, 'once for each blow of his own')
})
test('retiarius: a throw holds the man two seconds more, the net lies on the sand, and he walks to it', () => {
  const b = bout('retiarius'), me = { x: 0, z: 0 }, f = foeOf(b)
  boutTick(b, 0, me)
  assert.ok(!boutSend(b, { t: 'throw' }), 'not at a man on his feet')
  f.open = b.q.t + 1500
  assert.ok(boutSend(b, { t: 'throw' }))
  assert.equal(f.open, b.q.t + 3500)
  assert.ok(!boutSend(b, { t: 'throw' }), 'one net')
  const ev = until(b, me, (ev) => ev.some((e) => e.type === 'cast' && e.at === 'sand'))
  assert.ok(Math.hypot(b.cast.x - me.x, b.cast.z - me.z) >= 2.4)
  f.open = b.q.t + 1500
  assert.ok(!boutSend(b, { t: 'throw' }))
  me.x = b.cast.x
  me.z = b.cast.z
  assert.ok(boutTick(b, 50, me).some((e) => e.type === 'cast' && e.at === 'hand') && ev)
})
test('the murmillo answers blows on his shield; the secutor comes after a man who ran, not after a short step', () => {
  const b = bout('gaul', 'murmillo'), me = { x: 0, z: -1.2 }, f = foeOf(b)
  boutTick(b, 0, me)
  b.began = true
  f.next = 60000
  b.q.you.fight = 0
  const [e] = until(b, me, has('tele'), () => { f.hp = f.max }).filter((e) => e.type === 'tele')
  assert.equal(e.tele.key, 'answer')
  assert.ok(b.q.t < 30000)
  for (const [far, more] of [[1.7, 0], [4.5, 1]]) {
    const b = bout('gaul', 'secutor'), me = { x: 0, z: 1 }
    foeOf(b).moves = ['hunt+']
    until(b, me, has('tele'))
    let n = 0
    until(b, me, has('open'), (b, me) => { me.x = Math.min(far, me.x + 0.23); if (n) me.z += 0.23; if (shapesOf(b.q).some((s) => s.n === 'After you')) n = 1 })
    assert.equal(n, more, far + ' m')
  }
})
test('every type with every man: fair to a careful player and a clumsy one, no trap, no blind way', () => {
  const mean = {}
  for (const style of ALL) for (const foe of ALL) {
    const who = style + ' v ' + foe
    assert.ok(many('good', { style, foe, speed: 4.6 }, 20).won >= 75, who + ' good')
    const t = many('thumbs', { style, foe, speed: 4.6 }, 40).won
    assert.ok(t >= 25 && t <= 95, who + ' thumbs ' + t)
    mean[style] = (mean[style] || 0) + t / ALL.length
    let w = 0, crowd = 0
    for (let seed = 1; seed <= 20; seed++) {
      const r = play('stays close', { style, foe, seed, speed: 4.6 })
      assert.ok(!r.b.bored && mood(r.crowd) > 0, who)
      w += won(r)
    }
    assert.ok(w >= 13, who + ' stays close ' + w)
  }
  for (const [k, v] of Object.entries(mean)) assert.ok(v >= 40 && v <= 72, k + ' ' + v)
  for (const k of Object.keys(BLIND)) for (const foe of ALL) {
    let w = 0
    for (const style of ALL) for (let seed = 1; seed <= 12; seed++) w += won(mash(k, { style, foe, seed, speed: 4.6 }))
    assert.ok(w / 0.72 <= 6, k + ' beats ' + foe + ' ' + (w / 0.72).toFixed(1) + '%')
  }
})
test('each man changes once, and says so', () => {
  for (const k of ALL) assert.ok(TURN_SAY[k] && WAYS[k].later.some((m) => !WAYS[k].moves.includes(m)), k)
})
test('nobody is hurt before the first red, and the first opening comes soon, with every type', () => {
  for (const style of ALL) for (const foe of ALL) {
    const b = bout(style, foe, { spot: { x: 0, z: -1 } }), me = { x: 0, z: 0.5 }
    for (let i = 0; i < 400 && !b.began; i++) (me.x = Math.sin(i / 3) * 3), boutTick(b, 50, me), b.began || assert.equal(b.q.you.hp, b.q.you.max)
    let first = 0
    for (let seed = 1; seed <= 15; seed++) first += (play('fair', { style, foe, seed, speed: 4.6 }).b.firstOpen || 30000) / 15
    assert.ok(first < 9500, style + ' v ' + foe + ' ' + first)
  }
})
test('others see his type; an older game skips the word and shows the nearest kit', () => {
  const s = fresh()
  try {
    for (const k of ALL) {
      Object.assign(busy, { word: 'inabout', kit: STYLES[k].kit, type: k })
      const l = lookOf(s), theirs = kitOf(l)
      assert.ok(l.length <= 10 && l.every((w) => /^[a-z]{2,12}$/.test(w)), k + ' ' + l) // (the server's own rule)
      assert.equal(l.find((w) => typeOf(w)), k)
      assert.equal(busyWith(l), 'in a bout')
      assert.ok(Object.values(theirs).length && Object.values(theirs).every((w) => equipment[w]), k)
    }
  } finally {
    Object.assign(busy, { word: '', kit: null, type: '' })
  }
  assert.ok(!lookOf(s).some((w) => typeOf(w)))
})
test('what he goes in as is remembered; an old record has none, and rubbish there is dropped', () => {
  const s = fresh()
  settle(s, { id: 'bis', as: 'murmillo', result: 'won', crowd: 60, base: 10, match: 'even' })
  sand(s).type = 'murmillo'
  assert.deepEqual([seen(restore(JSON.stringify(s), null)).type, seen(s).as], ['murmillo', { murmillo: 1 }])
  const old = { ...s, games: { sand: { bouts: 3, run: 1, best: 2, men: { segomar: [2, 1, 0, 0] }, last: ['segomar'], streak: {} } } }
  assert.equal(seen(restore(JSON.stringify(old), null)).type, undefined)
  for (const bad of [{ type: 5 }, { as: 'x' }, { as: { gaul: -2 } }]) { const r = seen(restore(JSON.stringify({ ...s, games: { sand: bad } }), null)); assert.ok(r.type === undefined && !Object.keys(r.as || {}).length) }
})
test('which new moves he has been told of is remembered, and rubbish there is dropped', () => {
  for (const [was, now] of [[['gaul'], ['gaul']], [7, undefined], [[3, 'samnite'], ['samnite']], [{}, undefined]]) { const s = fresh(); s.games = { sand: { hands: was } }; assert.deepEqual(seen(s).hands, now) }
})
test('every type has its words, its figure and its place at the gate', () => {
  assert.deepEqual([...text.types.now].sort(), [...ALL].sort())
  for (const k of ALL) assert.ok(typeOf(k) && text.types[k].how && text.types[k].name === STYLES[k].name, k)
})
test('the card tells the truth: better than his own average against the man he beats, worse against the one he fears', () => {
  const rate = (style, foe) => (many('fair', { style, foe, speed: 4.6 }, 60).won + many('thumbs', { style, foe, speed: 4.6 }, 60).won) / 2
  for (const style of ALL) {
    const row = Object.fromEntries(ALL.map((foe) => [foe, rate(style, foe)])), mean = ALL.reduce((n, k) => n + row[k], 0) / ALL.length, { beats, loses } = STYLES[style]
    assert.ok(row[beats] > mean + 3 && row[loses] < mean - 3, style + ' ' + mean.toFixed(0) + ' ' + JSON.stringify(row))
  }
})

test('the match line and the advice after a loss agree with the bouts, for every type against every man', () => {
  const rate = (style, foe) => (many('fair', { style, foe, speed: 4.6 }, 60).won + many('thumbs', { style, foe, speed: 4.6 }, 60).won) / 2
  const now = Object.fromEntries(ALL.map((a) => [a, Object.fromEntries(ALL.map((b) => [b, rate(a, b)]))])), off = []
  for (const a of ALL) for (const b of ALL) {
    const n = now[a][b], word = suits(a, b), { beats, loses } = STYLES[a]
    if (Math.abs(n - ODDS[a][b]) > 11) off.push(a + ' v ' + b + ' table ' + ODDS[a][b] + ', now ' + n.toFixed(0)) // (120 bouts here: give or take nine)
    if (b === beats) assert.equal(word, 'good', a + ' beats ' + b); else if (b === loses) assert.equal(word, 'bad', a + ' fears ' + b)
    if (word === 'bad') { const best = rather(a, b); assert.ok(best && suits(best, b) !== 'bad' && now[best][b] > n + 8, a + ' v ' + b + ': go in as ' + best) }
  }
  assert.deepEqual(off, [], 'tests/odds: count them again')
})
