// What a race pays, what the save remembers, and the quest's wiring.
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { settle, seen, purse, xpFor, paint, colourOf, levelOf, talkOf, races, starOf, ribbons, SLOWEST, QUICKEST, skipRace } from '../src/racing/chariot-record.js'
import { quests, racePlaces } from '../quests/races.js'
import { busy, savedAt } from '../src/network/presence.js'
import { nearest, route, walkable } from '../src/city/world.js'
import { great, without } from '../src/landmarks/great.js'
import { readFileSync } from 'node:fs'
const run = (o) => ({ home: true, place: 2, time: 97.31, shaved: 1, laps: 2, share: 1, ...o })
test('a better place pays more; staying out pays no purse', () => {
  for (const p of [1, 2, 3]) assert.ok(purse(run({ place: p }), 12) > purse(run({ place: p + 1 }), 12)), assert.ok(xpFor(8, run({ place: p })) > xpFor(8, run({ place: p + 1 })))
  assert.equal(purse(run({ home: false })), 0)
  assert.equal(xpFor(8, run({ home: false, share: 0, shaved: 0 })), 0)
})
test('the first win pays once more, and a best time beaten by half a second', () => {
  const s = fresh(), g = s.gold, a = settle(s, run({ place: 1 })), b = settle(s, run({ place: 1 })), c = settle(s, run({ place: 1, time: 97 })), d = settle(s, run({ place: 1, time: 95 }))
  assert.deepEqual([a.firstWin, b.firstWin], [25, 0]); assert.equal(a.gold, b.gold); assert.equal(c.gold, b.gold); assert.ok(d.gold > c.gold); assert.equal(s.gold - g, 25 + a.gold + b.gold + c.gold + d.gold)
})
test('the best time is kept, a slower one is not, and a seven-lap time never counts', () => {
  const s = fresh()
  settle(s, run()); assert.equal(seen(s).best, 9731)
  settle(s, run({ time: 99 })); assert.equal(seen(s).best, 9731)
  assert.ok(settle(s, run({ time: 95.5, place: 1 })).newBest)
  settle(s, run({ time: 60, laps: 7 })); settle(s, run({ home: false, time: 0 }))
  { assert.deepEqual({ ...seen(s) }, { races: 5, wins: 1, best: 9550, shaves: 5 }) }
})
test('horses that finish alone: a win if they win, never a best time', () => {
  const s = fresh(), a = settle(s, run({ place: 1, time: 40, state: 'loose' }))
  assert.equal(seen(s).best, 0); assert.equal(seen(s).wins, 1); assert.equal(a.firstWin, 25); assert.equal(a.newBest, false)
})
test('the rivals learn from his wins and ease after two losses or a last place, within the caps, and never from the quest', () => {
  const s = fresh(), base = levelOf(s), go = (place, free = true) => settle(s, run({ place }), free).pace
  assert.equal(go(1, false), 0); assert.equal(levelOf(s), base); assert.equal(talkOf(s), '')
  assert.equal(go(1), 1); assert.ok(levelOf(s) > base); assert.equal(talkOf(s), 'quicker')
  assert.equal(go(2), 0); assert.equal(talkOf(s), ''); assert.equal(go(3), -1); assert.ok(levelOf(s) < base); assert.equal(talkOf(s), 'slower'); assert.equal(go(2), 0); assert.equal(go(2), -1)
  for (let i = 0; i < 60; i++) go(1); assert.equal(seen(s).pace, QUICKEST); assert.equal(talkOf(s), 'top'); assert.equal(go(1), 0)
  const back = restore(JSON.stringify(saveFile(s))); assert.equal(seen(back).pace, QUICKEST)
  for (let i = 0; i < 30; i++) go(4); assert.equal(seen(s).pace, SLOWEST)
  { const n = fresh(), one = (ahead, k = n) => settle(k, { ...run({ place: 1 }), ahead }, true) && seen(k).pace; assert.ok(one(3) > 10, 'a runaway first win'); const old = fresh(); for (let i = 0; i < 8; i++) settle(old, run({ place: 2 }), true); const was = seen(old).pace; assert.ok(one(3, old) - was <= 6); const l = fresh(); assert.equal(settle(l, run({ place: 4 }), true).pace, -1) }
  s.games.race.pace = 400; s.games.race.lost = 'x'; assert.equal(levelOf(s), base); assert.equal(races(s).lost, undefined)
})
test('a practised hand settles near 55 wins in a hundred; a slow follower is last less than once in four; better races are better places', async () => {
  const { run: race } = await import('./chariot-sim.js'), { practised, read450 } = await import('../src/racing/chariot-bots.js')
  const career = (make, from) => { const s = fresh(), all = []; for (let i = 0; i < 430; i++) { const o = race(from + i, make, { level: levelOf(s), star: starOf(s), you: 'white' }); settle(s, run({ place: o.place, home: o.home, time: o.time, ahead: o.margin || 0 }), true); if (i >= 30) all.push([o.time ?? 999, o.place, o.winner]) }
    all.sort((a, b) => a[0] - b[0]); const won = (l) => l.filter((o) => o[1] === 1).length / l.length, lost = (l) => { const n = {}, m = l.filter((o) => o[1] > 1); for (const o of m) n[o[2]] = (n[o[2]] || 0) + 1 / m.length; return n }; return { won: won(all), winners: lost(all), last: all.filter((o) => o[1] === 4).length / 400, quarters: [0, 1, 2, 3].map((i) => won(all.slice(i * 100, i * 100 + 100))), pace: seen(s).pace } }
  const able = career(practised, 5000), slow = career(read450, 9000)
  if (process.env.SHOW) console.log(able, slow)
  assert.ok(able.won > 0.45 && able.won < 0.64, 'practised ' + able.won); assert.ok(slow.last < 0.25, 'last ' + slow.last)
  for (const c of [able, slow]) for (const k of ['red', 'blue', 'green']) assert.ok(c.winners[k] > 0.2 && c.winners[k] < 0.5, k + ' ' + c.winners[k])
  for (const c of [able, slow]) assert.ok(c.quarters[0] >= 0.7 && c.quarters[3] < 0.25, c.quarters.join())
})
test('somebody else is on form each time, each as often, never his own colour; ribbons at 3, 8 and 15 wins', () => {
  const s = fresh(), n = {}; paint(s, 'blue'); let was = ''
  for (let i = 0; i < 300; i++) { const c = starOf(s); assert.notEqual(c, was); assert.notEqual(c, 'blue'); assert.equal(starOf(s), c); n[was = c] = (n[c] || 0) + 1; settle(s, run()) }
  assert.deepEqual(Object.values(n), [100, 100, 100])
  assert.deepEqual([0, 2, 3, 8, 14, 15, 99].map(ribbons), [0, 0, 1, 2, 2, 3, 3]); const b = fresh(); assert.deepEqual([1, 2, 3, 4].map(() => settle(b, run({ place: 1 })).ribbon), [false, false, true, false])
})
test('the record goes through a save; a broken one costs only itself', () => {
  const s = fresh(); settle(s, run()); paint(s, 'blue')
  const back = restore(JSON.stringify(saveFile(s))); assert.equal(colourOf(back), 'blue'); assert.equal(seen(back).races, 1)
  s.games.race = { races: -3, best: 'x', colour: 'pink' }; const b = restore(JSON.stringify(saveFile(s)))
  assert.ok(b); assert.deepEqual({ ...seen(b) }, { races: 0, wins: 0, best: 0, shaves: 0 }); assert.equal(colourOf(b), 'white')
  assert.equal(seen(fresh()).races, 0); assert.equal(fresh().games, undefined)
})
test('Both Hands is a side quest with a word for every way the race can end', () => {
  const [q] = quests, step = q.steps.find((x) => x.id === 'celsa')
  assert.ok(q.side)
  assert.deepEqual(Object.keys(step.byFlag.lines).filter((k) => !k.endsWith('-shy')).sort(), ['alone', 'dragged', 'first', 'last', 'out', 'placed', 'spare']); for (const [k, l] of Object.entries(step.byFlag.lines)) assert.equal(l.some(([, t]) => /Tonsor leant/.test(t)), !k.endsWith('-shy'), k)
})
test('an hour of nothing but races stays inside the rates (docs/PROGRESSION.md; economy.csv: Athletics)', async () => {
  // A practised hand, race after race; 20 s of gates, honours and card each time: nobody is quicker.
  const { run } = await import('./chariot-sim.js'), { practised, read450 } = await import('../src/racing/chariot-bots.js'), { LEVEL } = await import('../src/racing/chariot.js'), { xpFor: xpAt } = await import('../src/player/xp.js')
  for (const laps of [2]) for (const [name, make] of [['good', practised], ['reader', read450]]) for (const [lv, xpMax, dMax] of [[5, 2500, 80], [15, 4500, 200], [30, 7000, 250], [45, 10000, 250]]) {
    const s = fresh(); s.gold = 0
    s.games = { race: { races: 9, wins: 1, best: 5430, shaves: 0, pace: name === 'good' ? 19 : 0, lost: 0 } }; let t = 0, xp = 0, n = 0
    while (t < 3600) {
      s.xp.Athletics = xpAt(lv)
      const o = run(++n, make, { level: levelOf(s), laps }); t += o.time + 20
      xp += settle(s, { home: o.home, place: o.place, time: o.time, shaved: o.grades.shaved || 0, share: 1, laps, ahead: o.margin || 0 }, true).xp
    }
    if (process.env.SHOW) console.log(laps, 'laps', name, 'level', lv, n, 'races', xp, 'XP of', xpMax, s.gold, 'd of', dMax)
    // Denarii by what a person gets round to in an hour, some 25 races with the cards and the walk (as in bout-record); 90 at most to begin with.
    // Whoever presses "Race again" without a pause for a whole hour gets about 150: more than that would be too much.
    const an = (s.gold / n) * 25; assert.ok(xp <= xpMax, `${lv}: ${xp} XP`); assert.ok(an <= Math.max(90, dMax), `${lv}: ${an} d`); if (lv < 10) assert.ok(s.gold <= 160, `${lv}: ${s.gold} d without a pause`)
    if (name === 'good') assert.ok(xp > xpMax * 0.65, `${lv}: only ${xp} XP`)
  }
})
test('the race step finished from Settings > Testing: a win and its purse, no best time, and Celsa has her words', () => {
  const s = fresh(), gold = s.gold; skipRace(s)
  assert.equal(seen(s).wins, 1); assert.equal(seen(s).best, 0); assert.ok(s.gold > gold); assert.equal(s.flags['race-end'], 'first-shy'); assert.equal(levelOf(s), levelOf(fresh()), 'the free races stay as they are')
})
test('a save made in a race puts him at the stables, one that takes its place keeps its own, and one already made on the track can walk out', () => {
  const door = racePlaces['race-stables']; if (!door || !great.circus) return
  const home = { x: door.x + 0.4, z: door.z }, track = without(great.circus, -20, 14), p = { ...track }, saved = (q) => { const g = restore(JSON.stringify(saveFile({ ...fresh(), ...nearest(q) }))); return [g.x, g.z] }
  assert.equal(savedAt(p), p)
  busy.at = { ...home }; assert.deepEqual(saved(savedAt(p)), [door.x, door.z])
  Object.assign(p, { x: 0, z: 12 }); savedAt(p, true); Object.assign(p, track); assert.deepEqual(saved(savedAt(p)), [0, 12], 'a backup put in its place, and once more as the page goes')
  busy.at = null; assert.equal(savedAt(p), p); savedAt(p, true); assert.equal(busy.at, null)
  const old = saved(track), [x, z] = old; assert.ok(walkable(x, z)); const way = route({ x, z }, door); assert.ok(way?.length); assert.ok(Math.hypot(way.at(-1).x - door.x, way.at(-1).z - door.z) < 3)
  // Every place main.js writes down goes through it, and the race sets it before he is moved and lets go of it once he is back.
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8'), race = readFileSync(new URL('../src/racing/circus-race.js', import.meta.url), 'utf8')
  assert.ok(!/wakeIn\.from : nearest\(p\)/.test(main)); assert.equal(main.match(/wakeIn\.from : nearest\(savedAt\(p/g).length, 2); assert.ok(race.indexOf('busy.at = { x: p.x') < race.indexOf('m.raceStage('))
})
test('the button in the Circus is there on the sand, in the seats and in the gates, and nowhere else', async () => {
  const { inGreat } = await import('../src/landmarks/great.js'), C = great.circus, A = great.colosseum
  if (!C) return
  const on = (o, u, v) => inGreat(o, without(o, u, v))
  for (const [u, v] of [[0, 14], [-20, -14], [0, 38], [120, -36], [-178, 0], [178, 0]]) assert.ok(on(C, u, v), `${u}, ${v}`)
  for (const [u, v] of [[0, 60], [-230, 0], [0, -60]]) assert.ok(!on(C, u, v), `${u}, ${v}`)
  assert.ok(on(A, 0, 0) && on(A, 60, 0) && on(A, 0, -52)); assert.ok(!on(A, 90, 0) && !on(A, 60, 50)); assert.equal(inGreat(null, { x: 0, z: 0 }), false)
})
test('begun from that button, the quest pays once: the two talks passed over pay nothing', () => {
  const [q] = quests
  assert.deepEqual(q.steps.slice(0, 4).map((x) => x.id), ['titus', 'sura', 'ride', 'race'])
  for (const x of q.steps.slice(0, 2)) assert.ok(x.type === 'talk' && !x.grant && !x.keep && !x.flags && !x.reward, x.id)
})
test('the race stands among the errands once the First Day is over', async () => {
  const { errands } = await import('../src/quests/errands.js'), s = fresh(), at = { x: 0, z: 0 }
  assert.ok(!errands(s, at).some((e) => e.id === 'race')); s.quests = { prologue: { at: 9, done: true } }; delete s.intro
  const e = errands(s, at).find((q) => q.id === 'race'); assert.equal(e.go, 'circus door'); assert.match(e.text, /Titus/)
  s.quests['both-hands'] = { at: 8, done: true }; assert.match(errands(s, at).find((q) => q.id === 'race').text, /Celsa/)
})
