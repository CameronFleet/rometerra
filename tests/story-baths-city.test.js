import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { story } from '../stories/baths/story.js'
import { check } from '../stories/parts/check.mjs'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [w,h] of [[390,844],[844,390],[1280,800]]) test('city play at '+w+'x'+h,async()=>{
  globalThis.innerWidth=w
  globalThis.innerHeight=h
  const s=recommended()
  const report=await check(story,s)
  assert.ok(report.left && report.reloaded && report.lost && report.retried)
  assert.equal(report.earned,0)
  assert.equal(report.paid['baths:warn'],1)
  assert.equal(report.paid['baths:toll'],1)
  assert.equal(s.quests['st-baths'].flags.list,'warn')
  assert.equal(report.pictures.length,story.actions.length*2)
})
test('phone with reduced motion, including replay',async()=>{
  globalThis.innerWidth=390
  globalThis.innerHeight=844
  const doc=globalThis.document
  globalThis.document={body:{classList:{contains:key=>key==='still'}}}
  try {
    const report=await check(story,recommended())
    assert.equal(report.pictures.length,story.actions.length*2)
    assert.equal(report.paid['baths:warn'],1)
  } finally {
    if (doc===undefined) delete globalThis.document
    else globalThis.document=doc
  }
})
test('all declared modules exist',async()=>{
  for (const file of story.files) assert.ok((await readFile(new URL('../'+file,import.meta.url))).length)
})
