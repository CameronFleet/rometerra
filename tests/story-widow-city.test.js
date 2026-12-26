import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { story } from '../stories/widow/story.js'
import { check } from '../stories/parts/check.mjs'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [w,h,still] of [[390,844],[844,390],[1280,800],[390,844,true]]) test('whole story at '+w+'x'+h+(still?', reduced motion':''),async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const doc = globalThis.document
  if (still) globalThis.document = { body:{ classList:{ contains:key=>key==='still' } } }
  try {
    const s = recommended(), report = await check(story,s)
    assert.ok(report.left && report.reloaded && report.lost && report.retried)
    assert.equal(report.earned,150*16)
    for (const key of ['spot','initials','fee','lesson','speech']) assert.equal(report.paid['widow:'+key],1,key)
    assert.equal(report.paid['widow:slip'],undefined)
    const { part,lesson } = s.quests['st-widow'].flags
    assert.deepEqual([part,lesson],['rope','speech'])
    assert.equal(report.pictures.length,story.actions.length*2)
  } finally {
    if (doc===undefined) delete globalThis.document
    else globalThis.document = doc
  }
})
test('all declared modules exist',async()=>{
  for (const file of story.files) assert.ok((await readFile(new URL('../'+file,import.meta.url))).length)
})
