// The net man: his one idea, and what the bots make of him (bout-net.js, bout-sim.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createBout, boutTick, foeOf, man, paceOf, mood, onSand } from '../src/arena/bout.js'
import { NETTED, DRAG, FLIGHT } from '../src/arena/bout-net.js'
import { isOpen } from '../src/arena/arena.js'
import { inShape } from '../src/arena/foes.js'
import { text } from '../quests/text-sand.js'
import { play, won, many, mash, BLIND } from './bout-sim.js'

const THREE = ['samnite', 'gaul', 'thracian']
const bout = (o = {}) => createBout({ man: man('florus', 'Florus', 'retiarius'), style: 'gaul', centre: { x: 0, z: 0 }, open: (x, z) => onSand(x, z), spot: { x: 0, z: -4 }, random: () => 0.1, ...o })
// Runs until `stop(events)`; walk(b, me) moves him first.
function until(b, me, stop, walk = () => {}, max = 400) {
  for (let i = 0; i < max; i++) {
    walk(b, me)
    b.q.you.hp = Math.max(b.q.you.hp, 40)
    const ev = boutTick(b, 50, me)
    if (stop(ev, b)) return ev
  }
  assert.fail('never came')
}
const net = (at) => (ev) => ev.some((e) => e.type === 'net' && e.at === at)
const cast = (b) => (foeOf(b).moves = ['cast'])

test('he throws where Lucius is going: walking on is caught, turning is not', () => {
  for (const turns of [false, true]) {
    const b = bout(), me = { x: -14, z: 4 }
    cast(b)
    let way = 1
    const [air] = until(b, me, net('air'), (_, me) => (me.x += 0.2 * way, me.x > 14 && (me.x = -14))).filter((e) => e.type === 'net')
    assert.ok(air.x > me.x + 1, 'the red is ahead of him')
    assert.equal(air.ms <= FLIGHT && air.ms > FLIGHT - 100, true)
    if (turns) way = -1
    const [end] = until(b, me, (ev) => ev.some((e) => e.type === 'net'), (_, me) => (me.x += (turns ? 0.25 : 0.12) * way)).filter((e) => e.type === 'net')
    assert.equal(end.at, turns ? 'sand' : 'you')
    assert.deepEqual([end.x, end.z], [air.x, air.z], 'it lands where it was thrown')
  }
})
test('short taps one way are a run as well: the red is ahead of him, and running straight on is caught; so is standing', () => {
  // As a thumb does it: a step of three metres, a moment, and the next one. 4.6 m/s, as in the game.
  for (const [name, far, rest] of [['long run', 12, 0], ['short taps', 3, 250], ['standing', 0, 0]]) {
    let caught = 0, ahead = 0
    for (let k = 0; k < 12; k++) {
      const b = bout(), me = { x: -24 + k * 0.4, z: 2 }
      let to = me.x, wait = 0, way = 1
      const walk = (b, me) => {
        if (Math.abs(to - me.x) < 0.01 && (wait += 50) > rest && far) (wait = 0), me.x * way > 18 && (way = -way), (to = me.x + far * way)
        b.going = Math.abs(to - me.x) > 0.01 ? { x: to, z: me.z } : null
        b.mine = !!b.going // (between two taps the game starts him back to his man)
        me.x += Math.sign(to - me.x) * Math.min(0.23, Math.abs(to - me.x))
      }
      cast(b)
      const was = way, [air] = until(b, me, net('air'), walk).filter((e) => e.type === 'net')
      ahead += Math.abs(air.x - me.x) / 12
      const [end] = until(b, me, (ev) => ev.some((e) => e.type === 'net'), walk).filter((e) => e.type === 'net')
      caught += end.at === 'you' || way !== was
    }
    assert.ok(far ? ahead > 2.2 : ahead < 0.2, name + ' ahead ' + ahead)
    assert.ok(caught >= 10, name + ' caught ' + caught + ' of 12')
  }
})
test('back beside his man by himself, he stands: the red comes under him, not beyond', () => {
  const b = bout(), me = { x: -5, z: 2 }
  cast(b)
  b.mine = false
  const [air] = until(b, me, net('air'), (b, me) => { b.mine = false; if (b.q.t > 1200) me.x = Math.min(0, me.x + 0.23) }).filter((e) => e.type === 'net')
  assert.ok(Math.hypot(air.x - me.x, air.z - me.z) < 0.5)
})
test('a miss: he has to fetch it, open the whole way; then it is in his hand again', () => {
  const b = bout(), me = { x: 0, z: 4 }
  cast(b)
  until(b, me, net('air'))
  until(b, me, net('sand'), (_, me) => (me.x = Math.min(6, me.x + 0.3)))
  const f = foeOf(b), was = Math.hypot(b.net.x - f.x, b.net.z - f.z)
  assert.ok(isOpen(b.q, f))
  for (let i = 0; i < 10; i++) boutTick(b, 50, me)
  assert.ok(Math.hypot(b.net.x - f.x, b.net.z - f.z) < was - 0.8, 'he walks to it')
  until(b, me, net('hand'))
  assert.ok(!isOpen(b.q, f))
})
test('standing on his net doesn’t keep it from him for good', () => {
  const b = bout(), me = { x: 0, z: 4 }
  cast(b)
  until(b, me, net('air'))
  until(b, me, net('sand'), (_, me) => (me.x = Math.min(5, me.x + 0.3)))
  const t = b.q.t, said = []
  until(b, me, net('hand'), (b, me) => (b.ev.forEach((e) => said.push(e.at)), (me.x = b.net.x), (me.z = b.net.z)))
  assert.ok(b.q.t - t > 4500 && b.q.t - t < 10000, 'held off it ' + (b.q.t - t))
})
test('caught: slow feet for a while, and the trident comes, and can still be stepped out of', () => {
  const b = bout(), me = { x: 0, z: 4 }
  cast(b)
  until(b, me, net('you'))
  assert.equal(paceOf(b), DRAG)
  const [e] = until(b, me, (ev) => ev.some((e) => e.type === 'tele')).filter((e) => e.type === 'tele')
  assert.equal(e.tele.key, 'skewer')
  const a = e.tele.a, step = (6 * DRAG * 50) / 1000
  let slow = 0
  // Seen after 0.6 s; then sideways, as fast as the net lets him.
  until(b, me, (ev) => ev.some((e) => e.type === 'boom'), (b, me) => { if ((slow += 50) > 600) (me.x += Math.cos(a) * step), (me.z -= Math.sin(a) * step) })
  assert.ok(!inShape(e.tele, me.x, me.z))
  for (let i = 0; i < NETTED / 50; i++) boutTick(b, 50, me)
  assert.equal(paceOf(b), 1)
})
test('after the turn there is no more net: two thrusts, the second where he has gone', () => {
  const b = bout(), me = { x: 0, z: 4 }, f = foeOf(b), teles = []
  until(b, me, (ev) => ev.some((e) => e.type === 'tele'))
  f.hp = Math.floor(f.max / 2) - 1
  b.q.you.fight = 0
  for (let i = 0; i < 1600 && b.q.status === 'play'; i++) {
    b.q.you.hp = 60
    f.hp = Math.max(f.hp, f.yields + 30)
    me.x += (f.x + 2 * Math.sin(i / 40) - me.x) * 0.1
    me.z += (f.z + 2 * Math.cos(i / 40) - me.z) * 0.1
    const before = b.q.phase
    for (const e of boutTick(b, 50, me)) if (e.type === 'tele' && before) teles.push([e.tele.key, e.n, Math.abs(Math.sin((Math.atan2(me.x - e.tele.x, me.z - e.tele.z) - e.tele.a) / 2))])
  }
  assert.ok(teles.length > 8 && teles.every(([k]) => k !== 'cast'), 'teles ' + teles.join(' '))
  const second = teles.filter(([k, n]) => k === 'thrust' && n)
  assert.ok(second.length > 2 && second.every(([, , off]) => off < 0.05), second.join(' '))
})
test('he is the hardest of them, and fair: every kit, no trap, no blind way', () => {
  const by = { good: 0, fair: 0, thumbs: 0 } // (thumbs: the one whose figures real taps in the browser bear out)
  for (const style of THREE) {
    for (const bot of Object.keys(by)) by[bot] += many(bot, { style, foe: 'retiarius', speed: 4.6 }, 60).won / 3
    let first = 0
    for (let seed = 1; seed <= 20; seed++) {
      const r = play('stays close', { style, foe: 'retiarius', seed, speed: 4.6 })
      assert.ok(!r.b.bored && mood(r.crowd) > 0 && r.q.stats.opens > 1, style + ' ' + seed)
      first += r.b.firstOpen / 20
    }
    assert.ok(first < 7500, 'first opening ' + first)
  }
  assert.ok(by.thumbs >= 33 && by.thumbs <= 52, 'thumbs ' + by.thumbs)
  assert.ok(by.fair >= 25, 'fair ' + by.fair)
  assert.ok(by.good >= 75, 'good ' + by.good)
  for (const k of Object.keys(BLIND)) {
    let w = 0
    for (const style of THREE) for (let seed = 1; seed <= 40; seed++) w += won(mash(k, { style, foe: 'retiarius', seed, speed: 4.6 }))
    assert.ok(w / 1.2 <= 6, k + ' ' + (w / 1.2).toFixed(1) + '%')
  }
})
test('nobody is hurt before his first red', () => {
  for (const style of THREE) {
    const b = bout({ style, spot: { x: 0, z: -1 } }), me = { x: 0, z: 0.5 }
    for (let i = 0, red = false; i < 400 && !red; i++) {
      me.x = Math.sin(i / 3) * 3
      red = boutTick(b, 50, me).some((e) => e.type === 'tele')
      if (!red) assert.equal(b.q.you.hp, b.q.you.max)
    }
  }
})
test('his files are served, his words are there, and no clock in the rules', () => {
  const files = readFileSync(new URL('../files.js', import.meta.url), 'utf8')
  for (const f of ['bout-net.js', 'bout-net-view.js']) assert.ok(files.includes("'" + f + "'"))
  assert.ok(!/Date|performance\.now/.test(readFileSync(new URL('../src/arena/bout-net.js', import.meta.url), 'utf8')))
  const o = text.opponents.florus
  for (const k of ['manner', 'enter', 'turn', 'beaten', 'victory', 'again']) assert.ok(o[k])
  assert.ok(o.fetch.length && o.caught.length && o.warn.length)
})
