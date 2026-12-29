import test from 'node:test'
import assert from 'node:assert/strict'
import { restore, fresh } from '../src/game/game.js'

test('a save past the First Day (Lv 12, later quests) loses the stale "First Day 13/13" strip on load', () => {
  const s = fresh()
  s.intro = 12
  s.quests = { prologue: { at: 3 }, 'morning-call': { at: 4, done: true }, formiae: { at: 2 } }
  const r = restore(JSON.stringify(s))
  assert.equal(r.intro, undefined)
  assert.equal(r.graduate, true)
  // A fresh First Day keeps its lessons.
  const n = fresh()
  n.intro = 3
  n.quests = { prologue: { at: 1 } }
  assert.equal(restore(JSON.stringify(n)).intro, 3)
})
