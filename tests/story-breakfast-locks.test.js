import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh } from '../src/game/game.js'
import * as Q from '../src/quests/quests.js'
import { on } from '../stories/switch.js'
import { registered } from '../stories/index.js'
import { begin,skip } from '../stories/engine.js'

// The copy work opened after The Morning Call. The new story tells that quest, so it opens it too.
test('A Place at Breakfast opens the copy work',{ skip:!on.breakfast },()=>{
  assert.ok(registered.some(q=>q.id==='breakfast'))
  const s = fresh()
  delete s.intro
  assert.equal(Q.fulfilled(s,'morning-call'),false)
  assert.ok(begin(s,'breakfast'))
  assert.ok(skip(s,'breakfast',s.receipts.stories.slots.breakfast.token).ok)
  assert.equal(Q.fulfilled(s,'morning-call'),true)
  assert.equal(Q.knownAs('morning-call'),'A Place at Breakfast')
  // (ink2-view.js needs a browser: read the line itself.)
  assert.match(readFileSync(new URL('../src/quests/ink2-view.js',import.meta.url),'utf8'),/kind === 'copywork'\) return Q\.fulfilled\(s, 'morning-call'\)/)
})
