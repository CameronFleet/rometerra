// What a race pays, what the save remembers, and the quest's wiring.
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../game.js'
import { saveFile } from '../mapsave.js'
import { settle, seen, purse, xpFor, paint, colourOf } from '../chariot-record.js'
import { quests } from '../quests/races.js'
const run = (o) => ({ home: true, place: 2, time: 97.31, shaved: 1, laps: 3, share: 1, ...o })
test('a better place pays more; staying out pays no purse', () => {
  for (const p of [1, 2, 3]) assert.ok(purse(run({ place: p })) > purse(run({ place: p + 1 }))), assert.ok(xpFor(8, run({ place: p })) > xpFor(8, run({ place: p + 1 })))
  assert.equal(purse(run({ home: false })), 0)
  assert.equal(xpFor(8, run({ home: false, share: 0, shaved: 0 })), 0)
})
test('the best time is kept, a slower one is not, and a seven-lap time never counts', () => {
  const s = fresh()
  settle(s, run()); assert.equal(seen(s).best, 9731)
  settle(s, run({ time: 99 })); assert.equal(seen(s).best, 9731)
  assert.ok(settle(s, run({ time: 95.5, place: 1 })).newBest)
  settle(s, run({ time: 60, laps: 7 })); settle(s, run({ home: false, time: 0 }))
  assert.deepEqual({ ...seen(s) }, { races: 5, wins: 1, best: 9550, shaves: 5 })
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
  assert.deepEqual(Object.keys(step.byFlag.lines).sort(), ['alone', 'dragged', 'first', 'last', 'out', 'placed', 'spare'])
})
