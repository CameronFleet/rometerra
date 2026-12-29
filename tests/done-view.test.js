import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../src/game/game.js'
import { quests } from '../quests/index.js'
import { complete } from '../src/quests/quests.js'
import { level, xpFor } from '../src/player/xp.js'
import { rewardRows, closing } from '../src/ui/done-view.js'

test('the page counts exactly what a quest has paid, for every quest', () => {
  for (const q of Object.values(quests)) {
    const s = Object.assign(fresh(), { opening: true }), was = structuredClone(s)
    const paid = complete(s, q.id), rows = rewardRows(paid, s)
    const by = (icon) => rows.find((r) => r.icon === icon)
    assert.equal(by('coin')?.n || 0, s.gold - was.gold, q.id)
    for (const k in s.xp) assert.equal(rows.find((r) => r.skill === k)?.n || 0, s.xp[k] - was.xp[k], q.id + ' ' + k)
    for (const r of rows.filter((r) => r.skill)) assert.equal(!!r.up, level(s.xp[r.skill]) > level(was.xp[r.skill]), q.id)
    assert.equal(by('medal')?.n || 0, (s.dignitas || 0) - (was.dignitas || 0))
    // Paid once: a second time there is nothing.
    const after = JSON.stringify(s)
    assert.equal(complete(s, q.id), null)
    assert.equal(JSON.stringify(s), after)
    // Everything it opens has words.
    assert.equal(!!by('map'), (paid.unlocks || []).some((k) => !k.startsWith('vow-')), q.id)
    assert.ok(closing(paid.close).length <= 171, q.id)
    assert.ok(paid.close.replace(/\s+/g, ' ').endsWith(closing(paid.close)), q.id)
  }
})
test('what an older save had open already is not told as news', () => {
  assert.equal(rewardRows({ unlocks: ['feud', 'grain'] }, fresh()).length, 0)
})
test('a level is told when these XP brought it', () => {
  const s = fresh()
  s.xp.Scribing = xpFor(5) + 1
  assert.equal(rewardRows({ xp: { Scribing: 2 } }, s)[0].up, 5)
  assert.equal(rewardRows({ xp: { Scribing: 1 } }, s)[0].up, 0)
})
