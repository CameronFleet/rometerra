import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/quests/quest-places.js'
import { story } from '../stories/beans/story.js'
import { check } from '../stories/parts/check.mjs'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [w,h] of [[390,844],[844,390],[1280,800]]) test('the whole story, a loss, a reload and a replay at '+w+'x'+h,async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const s = recommended()
  const r = await check(story,s)
  assert.ok(r.left && r.reloaded && r.lost && r.retried)
  assert.equal(r.earned,60*16)
  assert.equal(s.quests['st-beans'].flags.choice,'masks')
  assert.equal(r.pictures.length,story.actions.length*2)
})
