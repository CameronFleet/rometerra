import test from 'node:test'
import assert from 'node:assert/strict'
import { games } from './journal-saves.js'
import { rows, groups, read, write, feudStatus, KEY, kinds } from '../journal.js'
import { errands, finished } from '../errands.js'
import { catalogue } from '../map.js'
import { quests } from '../quests/index.js'
import { onceOnly } from '../quest-skip.js'
const saves = await games((f) => import('../' + f)), at = { x: 8, z: 8 }

test('every quest has one line, in its story line, The Feud among them; none is an errand', () => {
  for (const [name, make] of Object.entries(saves)) {
    const s = make(), all = groups(s).flatMap((g) => g.rows), ids = all.map((r) => r.id)
    assert.equal(new Set(ids).size, ids.length, name)
    for (const id of [...Object.keys(quests), 'feud']) assert.ok(ids.includes(id), name + ' ' + id)
    for (const r of all) assert.ok(kinds.includes(r.status) && (r.status === 'locked') === !!r.need, r.id + ' ' + r.status + ' ' + r.need)
    assert.ok(!errands(s, at).some((e) => /Feud|Muster/.test(e.name)))
  }
  assert.equal(feudStatus(saves['the middle']()), 'active')
  assert.ok(rows(saves['the middle']()).find((r) => r.id === 'name-on-the-wall').group === 'sand')
})
test('the errands: nearest first, once each, and on the map once', () => {
  for (const [name, make] of Object.entries(saves)) {
    const s = make(), list = errands(s, at)
    assert.deepEqual(list.map((e) => e.d), list.map((e) => e.d).sort((a, b) => a - b), name)
    const map = catalogue({ state: s, p: at }), keys = map.map((e) => e.key)
    assert.equal(new Set(keys).size, keys.length)
    assert.deepEqual(map.filter((e) => e.errand).map((e) => e.errand.id).sort(), list.map((e) => e.id).sort())
    assert.ok(!map.some((e) => e.f === 'quest' && /Job|Story/.test(e.sub)), 'nor under Quests')
    assert.equal(map.filter((e) => /Cacus/.test(e.name)).length, 1)
  }
})
test('a story that is over goes to Done, and is no errand any more', () => {
  const s = saves['nearly done'](), over = finished(s).map((o) => o.name)
  assert.deepEqual(over, ['A City Divided', 'A Light for Home', 'A Long Road South', 'The double toll', 'Uncle on the roll', 'Fireproof, mostly'])
  assert.ok(!errands(s, at).some((e) => over.includes(e.name)))
  assert.ok(over.every((n) => rows(s).some((r) => r.name === n && r.status === 'done')))
})
test('what is put away is kept on the phone, with what was done by then; nothing of it in the save; and forgotten by Start fresh', () => {
  const kept = new Map(), store = () => ({ getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) })
  assert.equal(read(store).off.size, 0)
  write(store, new Set(['done', 'locked']), ['birds'])
  assert.deepEqual([[...read(store).off], [...read(store).known]], [['done', 'locked'], ['birds']])
  write(store, new Set(), ['birds'])
  assert.equal(kept.size, 0)
  kept.set(KEY, 'nonsense done x')
  assert.deepEqual([...read(store).off], ['done'])
  const shut = () => { throw new Error('no store') }
  write(shut, new Set(['done']), [])
  assert.ok(read(shut).off.has('done'), 'a browser that keeps nothing: for as long as the page is open')
  write(shut, new Set(), [])
  assert.ok(onceOnly.includes(KEY))
})
