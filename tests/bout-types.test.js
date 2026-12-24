// The types of gladiator: each one's idea, and what the bots make of them (bout-types.js, bout-sim.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { createBout, boutTick, boutSend, foeOf, man, mood, onSand, wayBack, isRound, paceOf, STYLES, WAYS, TURN_SAY } from '../bout.js'
import { BRACE, HELD, worthOf, ownTick } from '../bout-types.js'
import { isOpen, shapesOf } from '../arena.js'
import { lookOf, kitOf, busy, busyWith } from '../presence.js'
import { settle, seen, sand } from '../bout-record.js'
import { fresh, restore } from '../game.js'
import { text } from '../quests/text-sand.js'
import { typeOf } from '../gladiator-kit.js'
import { equipment } from '../kit.js'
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
test('secutor: after a clean dodge he charges in, first blow heavy; the red reaches him late, never too late', () => {
  const b = bout('secutor'), me = { x: 0, z: 0 }, f = foeOf(b)
  f.moves = ['longchop']
  let at = 0
  const [e] = until(b, me, has('tele')).filter((e) => e.type === 'tele')
  at = b.q.t - e.tele.start
  assert.ok(at >= 200 && at <= 300, 'seen after ' + at)
  until(b, me, has('charge'), (b, me) => (me.x = Math.min(3.4, me.x + 0.2)))
  assert.equal(paceOf(b), 3)
  // Every red of every man still leaves a thumb of 450 ms more than a second to walk.
  for (const foe of ALL) for (let s = 1; s <= 4; s++) { const b = bout('secutor', foe, { random: Math.random }), me = { x: 0, z: 0 }; for (let i = 0; i < 900 && !b.result; i++) { b.q.you.hp = 78; for (const e of boutTick(b, 50, me)) if (e.type === 'tele') assert.ok(e.tele.at - b.q.t - 450 >= 1000, foe + ' ' + e.tele.key + ' ' + (e.tele.at - b.q.t)) } }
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
test('hoplomachus: worth most on a man who walks onto the point, hardly half right up against him', () => {
  const b = bout('hoplomachus'), f = foeOf(b)
  const at = (d, off = false) => (Object.assign(b.me, { x: f.x, z: f.z + d }), worthOf(b, off))
  assert.ok(at(3) > at(2.1) && at(2.1) > at(1.4) && at(3, true) < at(3))
})
test('provocator: a tap on the man he is fighting calls the red out; dodged, he is open for longer; not twice at once', () => {
  const b = bout('provocator'), me = { x: 0, z: -1.5 }
  assert.ok(!boutSend(b, { t: 'dare' }), 'nobody has struck yet')
  until(b, me, has('open'), (b, me) => { const s = shapesOf(b.q)[0]; if (s) me.x += 0.23 })
  until(b, me, (ev, b) => !isOpen(b.q, foeOf(b)))
  foeOf(b).next = b.q.t + 9000
  Object.assign(me, { x: foeOf(b).x, z: foeOf(b).z + 1.4 })
  boutTick(b, 50, me)
  assert.ok(boutSend(b, { t: 'dare' }) && !boutSend(b, { t: 'dare' }))
  const t = b.q.t
  until(b, me, has('tele'))
  assert.ok(b.q.t - t < 600)
  until(b, me, has('open'), (b, me) => { if (shapesOf(b.q).length) me.x += 0.23 })
  assert.ok(foeOf(b).open - b.q.t > 3000)
})
test('dimachaerus: every blow in a row is worth more, and one in the red ends it', () => {
  const b = bout('dimachaerus'), me = { x: 0, z: 0 }
  boutTick(b, 0, me)
  const one = worthOf(b)
  for (let i = 0; i < 4; i++) ownTick(b, me, [{ type: 'fx', from: -1, dmg: 3 }])
  assert.ok(worthOf(b) > one * 1.5)
  ownTick(b, me, [{ type: 'boom', hit: true }])
  assert.equal(worthOf(b), one)
})
