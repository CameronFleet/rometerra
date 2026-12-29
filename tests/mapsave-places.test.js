// Rome and Ostia change size at different times (mapsave.js): four builds, Rome 1 or 2 with Ostia 1 or a made-up 2, and
// a save carried between them in every order, from either place, with things dropped in both.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Worker } from 'node:worker_threads'
import { fresh } from '../src/game/game.js'
const workers = {}
for (const r of [1, 2])
  for (const o of [1, 2]) {
    const w = new Worker(new URL('./places-worker.js', import.meta.url), { workerData: { ostia: o }, env: { ...process.env, ROME_MAP: String(r) } })
    await new Promise((done, fail) => (w.once('message', done), w.once('error', fail)))
    const calls = new Map()
    let n = 0
    w.on('message', ({ id, value }) => calls.get(id)(value))
    const ask = (op, value) => new Promise((done) => (calls.set(++n, done), w.postMessage({ id: n, op, value })))
    workers['' + r + o] = { open: (t) => ask('open', t), write: (s) => ask('write', s), nearest: (p) => ask('nearest', p), about: () => ask('about'), end: () => w.terminate() }
  }
test.after(() => Promise.all(Object.values(workers).map((w) => w.end())))
const goods = ({ s }) => {
  const t = JSON.parse(JSON.stringify(s))
  for (const k of ['x', 'z', 'maps']) delete t[k]
  t.ground = t.ground.map(({ x, z, ...q }) => q)
  t.watch.board.foes = t.watch.board.foes.map(({ x, z, ...e }) => e)
  return t
}
const places = ({ s }) => [[s.x, s.z], ...s.ground.map((q) => [q.x, q.z]), ...s.watch.board.foes.map((q) => [q.x, q.z])]
// From build 11 (today), him in Rome or Ostia, one thing dropped in each, and a fight parked in Rome.
async function start(where, i) {
  const b = workers['11']
  const rome = await b.nearest({ x: 300 - i * 70, z: 200 - i * 45 }),
    ostia = await b.nearest({ x: 2330 + i * 9, z: -80 + i * 13 })
  const s = { ...fresh(), gold: 40 + i, serial: 3, played: 100, ...(where === 'rome' ? rome : ostia) }
  s.ground = [{ id: 1, k: 'coin', n: 2, ...rome, at: 90 }, { id: 2, k: 'bread', n: 1, ...ostia, at: 91 }]
  const foe = async (dx, side) => ({ ...(await b.nearest({ x: rome.x + dx, z: rome.z })), hp: 5, max: 9, cooldown: 0, side })
  s.watch.board = { turn: 1, hp: 7, max: 10, cooldown: 0, foes: [await foe(3, 0), await foe(-3, 1)] }
  return s
}
test('the made-up Ostia really is another size', async () => {
  assert.notDeepEqual((await workers['12'].about()).bounds, (await workers['11'].about()).bounds)
  assert.deepEqual((await workers['21'].about()).bounds, (await workers['11'].about()).bounds)
})
for (const where of ['rome', 'ostia'])
  test('saved in ' + where + ': each place converted once, in either order, back and forth', async () => {
    for (let i = 0; i < 8; i++) {
      const s = await start(where, i),
        first = await workers['11'].write(s)
      // What each build makes of the first file. Every road must lead to the same places.
      const right = {}
      for (const [k, w] of Object.entries(workers)) {
        right[k] = await w.open(first)
        assert.ok(right[k]?.free && right[k].where === where, k)
        assert.deepEqual(goods(right[k]), goods({ s }))
      }
      const [r11, r21, r12, r22] = ['11', '21', '12', '22'].map((k) => places(right[k]))
      // Only the place that changed has moved. (Index 0 is him, 1 the thing in Rome, 2 the thing in Ostia.)
      assert.deepEqual([r21[2], r12[1], r22[1], r22[2]], [r11[2], r11[1], r21[1], r12[2]])
      assert.notDeepEqual(r12[2], r11[2])
      if (Math.hypot(...r11[1]) > 40) assert.notDeepEqual(r21[1], r11[1])
      assert.deepEqual(r22[0], where === 'rome' ? r21[0] : r12[0])
      for (const road of [
        ['21', '22', '22', '22'], // Rome first, then Ostia
        ['12', '22', '22'], // Ostia first
        ['21', '11', '21', '22'], // rolled back in between
        ['21', '22', '21', '22', '12', '22', '11', '22'],
        ['22', '11', '12', '11', '21', '22', '11'],
      ]) {
        let text = first
        for (const [n, k] of road.entries()) {
          const got = await workers[k].open(text)
          assert.ok(got, road.slice(0, n + 1).join(' > '))
          assert.deepEqual(places(got), places(right[k]), road.slice(0, n + 1).join(' > '))
          assert.deepEqual(goods(got), goods({ s }))
          text = await workers[k].write(got.s)
          assert.ok(text.length < 40000)
        }
      }
      // He walks a little after a roll-back: that is where he is, in the new size, and the rest has not stirred.
      const got = await workers['22'].open(await workers['22'].write(right['22'].s)),
        rolled = await workers['11'].open(await workers['22'].write(got.s))
      Object.assign(rolled.s, await workers['11'].nearest({ x: rolled.s.x + 9, z: rolled.s.z + 7 }))
      const on = await workers['22'].open(await workers['11'].write(rolled.s))
      const same = await workers['22'].open(await workers['11'].write({ ...s, x: rolled.s.x, z: rolled.s.z }))
      assert.deepEqual(places(on)[0], places(same)[0])
      assert.deepEqual(places(on).slice(1), places(right['22']).slice(1))
    }
  })
