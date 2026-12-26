import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { story } from '../stories/feud/story.js'
import { check } from '../stories/parts/check.mjs'
import { level } from '../xp.js'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [w,h,still] of [[390,844],[844,390],[1280,800],[390,844,true]]) test('whole story at '+w+'x'+h+(still?', reduced motion':''),async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const doc = globalThis.document
  if (still) globalThis.document = { body:{ classList:{ contains:key=>key==='still' } } }
  try {
    const s = recommended(), report = await check(story,s)
    assert.ok(report.left && report.reloaded && report.lost && report.retried)
    // (each of the seven fees holds his Streetwise level as well; it may rise on the way)
    const lv = level(recommended().xp.Streetwise), bonus = report.earned/16-275
    assert.ok(Number.isInteger(bonus) && bonus>=7*lv && bonus<=7*level(s.xp.Streetwise),'earned '+report.earned)
    for (const key of ['fee-1','fee-7','tier-1','tier-12','cingulum','pilum','show']) assert.equal(report.paid['feud:'+key],1,key)
      const { answer,seat,keeper } = s.quests['st-feud'].flags
    assert.deepEqual([answer,seat,keeper],['name','family','stewards'])
    assert.equal(report.pictures.length,story.actions.length*2)
  } finally {
    if (doc===undefined) delete globalThis.document
    else globalThis.document = doc
  }
})
test('all declared modules exist',async()=>{
  for (const file of story.files) assert.ok((await readFile(new URL('../'+file,import.meta.url))).length)
})
