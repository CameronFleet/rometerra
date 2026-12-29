// The save of the smaller city, kept as it was before the bigger one opens it (mapsave.js keepBefore, main.js).
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile, keepBefore, beforeKey } = await import('../src/map/mapsave.js')
const KEY = 'via-sacra-1', COPY = 'via-sacra-1.before-new-city'
// A browser's storage, with room for so many letters.
const shelf = (room = Infinity) => {
  const m = new Map(), log = []
  return {
    m, log,
    set room(n) { room = n },
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem(k, v) {
      const others = [...m].reduce((n, [q, t]) => n + (q === k ? 0 : q.length + t.length), 0)
      if (others + k.length + v.length > room) throw Error('QuotaExceededError')
      m.set(k, v)
      log.push(k)
    },
  }
}
// What main.js does: once as the page opens, then at every save.
const boot = (store) => {
  const raw = store.getItem(KEY)
  let held = keepBefore(store, KEY, raw) ? null : raw
  const s = restore(raw, null)
  return {
    s,
    save() {
      if (held != null && !keepBefore(store, KEY, held)) return false
      held = null
      store.setItem(KEY, JSON.stringify(saveFile(s)))
      return true
    },
  }
}
// (Spaces and an unknown key: the copy has to be the same letters, not only the same save.)
const old = (gold = 321) => '  ' + JSON.stringify({ ...fresh(), x: 0, z: 3, gold, played: 50, somethingNew: ['kept'] }, null, 1) + '\n'
test('the first opening keeps the very text, under a name of its own, before the save changes', () => {
  const store = shelf(), text = old()
  store.m.set(KEY, text)
  const g = boot(store)
  assert.equal(beforeKey(KEY), COPY)
  assert.deepEqual([store.getItem(COPY), store.getItem(KEY), store.log], [text, text, [COPY]])
  assert.equal(g.s.gold, 321)
  assert.ok(g.save())
  assert.notEqual(store.getItem(KEY), text)
  assert.ok(JSON.parse(store.getItem(KEY)).maps.rome3)
})
test('written once, and still there after many saves and openings', () => {
  const store = shelf(), text = old()
  store.m.set(KEY, text)
  for (let day = 0; day < 6; day++) {
    const g = boot(store)
    for (let i = 0; i < 40; i++) (g.s.gold += 1), assert.ok(g.save())
  }
  assert.equal(JSON.parse(store.getItem(KEY)).gold, 321 + 240)
  assert.equal(store.getItem(COPY), text)
  assert.deepEqual(store.log.filter((k) => k !== KEY), [COPY])
})
test('no room for it: the save stays as it was, he plays on, and it is kept as soon as there is room', () => {
  const text = old(), store = shelf(KEY.length + text.length + 100)
  store.m.set(KEY, text)
  const g = boot(store)
  assert.equal(g.s.gold, 321)
  g.s.gold = 500
  for (let i = 0; i < 5; i++) assert.equal(g.save(), false)
  assert.deepEqual([...store.m], [[KEY, text]])
  store.room = 1e6
  assert.ok(g.save())
  assert.deepEqual([store.getItem(COPY), JSON.parse(store.getItem(KEY)).gold], [text, 500])
})
test('a browser that says yes and keeps something else is not believed', () => {
  const store = shelf(), text = old()
  store.m.set(KEY, text)
  const put = store.setItem
  store.setItem = (k, v) => put(k, v.slice(0, 50))
  assert.equal(keepBefore(store, KEY, text), false)
  assert.equal(store.getItem(KEY), text)
})
test('an earlier copy is never written over: another save of the smaller city gets the next name', () => {
  const store = shelf()
  for (const gold of [1, 2, 1, 3]) assert.ok(keepBefore(store, KEY, old(gold)))
  assert.deepEqual([...store.m], [[COPY, old(1)], [COPY + '2', old(2)], [COPY + '3', old(3)]])
})
test('nothing to keep: no save yet, one the bigger city made, or one nobody can read', () => {
  const store = shelf()
  const made = JSON.stringify(saveFile(restore(old(), null)))
  for (const raw of [null, made, '{broken', 'null']) assert.ok(keepBefore(store, KEY, raw), String(raw).slice(0, 20))
  assert.deepEqual(store.log.filter((k) => k !== COPY), [])
})
test('today’s city keeps no copy', async () => {
  const { execFileSync } = await import('node:child_process')
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', "const { keepBefore } = await import('./src/map/mapsave.js'); const l = []; console.log(keepBefore({ getItem: () => null, setItem: (k) => l.push(k) }, 'k', '{}'), l.length)"], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, ROME_MAP: '1' }, encoding: 'utf8' })
  assert.equal(out.trim(), 'true 0')
})
