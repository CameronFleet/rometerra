import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, saveKey as key } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { begin, registerStories } from '../stories/engine.js'
import { beforeKey, keepBefore, settleOnce } from '../stories/store.js'
import { reed, clay } from './fixtures/stories/dummies.js'

registerStories([reed, clay])
const copy = beforeKey(key)
const raw = '  ' + JSON.stringify(saveFile({ ...fresh(), receipts: { older: ['£', 2] } }), null, 1) + '\n'
function shelf() {
  const data = new Map([[key, raw]]), writes = []
  return {
    data, writes, getItem: (k) => data.get(k) ?? null,
    setItem(k, v) {
      data.set(k, v)
      writes.push(k)
    },
  }
}

test('first begin verifies the untouched text before committing, once per journey', () => {
  const store = shelf(), s = restore(raw, null)
  const get = store.getItem
  let verified = false
  store.getItem = (k) => {
    if (k === copy && store.writes.length) {
      assert.equal(s.receipts.stories, undefined)
      assert.deepEqual(s.quests, {})
      verified = true
    }
    return get(k)
  }
  assert.ok(begin(s, 'reed', { store, key, raw }))
  assert.ok(verified)
  assert.equal(get(copy), raw)
  assert.equal(get(key), raw)
  const next = JSON.stringify(saveFile(s))
  store.setItem(key, next)
  assert.ok(begin(restore(next, null), 'clay', { store, key }))
  assert.ok(keepBefore(store, key, next))
  assert.deepEqual(store.writes, [copy, key])
  assert.equal(get(copy), raw)
})

test('do not overwrite a different first save, and reuse an identical backup', () => {
  const store = shelf()
  store.data.set(copy, 'another journey')
  assert.ok(settleOnce(restore(raw, null), 'reed:fee', { denarii: 1 }, { store, key }).paid)
  assert.ok(keepBefore(store, key, raw))
  assert.ok(keepBefore(store, key, null))
  assert.deepEqual(store.writes, [copy + '2'])
  assert.equal(store.getItem(copy), 'another journey')
  assert.equal(store.getItem(copy + '2'), raw)
})

test('storage failures, bad source text and wrong read-back block both first writes', () => {
  const fail = () => { throw Error('storage blocked') }
  for (const store of [
    { getItem: fail }, { ...shelf(), setItem: fail }, { ...shelf(), setItem() {} },
    { ...shelf(), setItem(k, v) { this.data.set(k, v.trim()) } },
    { ...shelf(), setItem() { this.getItem = fail } },
    { getItem: () => 'wrong' }, { getItem: () => '{' },
    { getItem: () => '{"receipts":{"stories":null}}' },
  ]) {
    const s = restore(raw, null), saved = JSON.stringify(s)
    assert.equal(begin(s, 'reed', { store, key }), false)
    assert.equal(settleOnce(s, 'reed:fee', { denarii: 1 }, { store, key }).paid, false)
    assert.equal(JSON.stringify(s), saved)
  }
})
