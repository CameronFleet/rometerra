import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../src/game/game.js'
import { advance, start } from '../src/quests/quests.js'
import { reward } from '../src/arena/legion.js'

const ready = () => {
  const s = fresh()
  s.quests = { ...s.quests, warnings: { at: 1, done: true } }
  delete s.opening
  return s
}
const have = (s) => ({ gold: s.gold, dignitas: s.dignitas || 0, missile: s.xp.Missile })
const quest = (s) => {
  if (!s.quests.muster) assert.ok(start(s, 'muster'))
  let r
  for (let n = 0; n < 5 && !s.quests.muster.done; n++) r = advance(s, 'muster', { status: 'won' })
  assert.ok(s.quests.muster.done)
  return r.rewards
}
const once = (a, b) => assert.deepEqual([b.gold - a.gold, b.dignitas - a.dignitas, b.missile - a.missile], [60, 2, 500])

test('The Muster Line pays its award once: drill, then altar', () => {
  const s = ready(), a = have(s)
  reward(s, { win: true, total: 15 })
  const r = quest(s)
  once(a, have(s))
  assert.equal(r.gold, 0)
  assert.ok(s.vows.known.includes('mars'), 'the vow is still taught at the altar')
})
test('an old save whose drill was won before the award existed is paid at the altar, and not again on the field', () => {
  const s = ready()
  s.legion = { runs: 1, wins: 1, best: 9 }
  const a = have(s)
  quest(s)
  once(a, have(s))
  reward(s, { win: true, total: 15 })
  assert.equal(s.gold - a.gold, 64, 'only the four denarii of any later win')
  assert.equal(s.dignitas - a.dignitas, 2)
})
