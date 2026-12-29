import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { story } from '../stories/feud/story.js'
import { check } from '../stories/parts/check.mjs'
import { awards } from '../stories/feud/rules.js'
import { level } from '../src/player/xp.js'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [w,h,still] of [[390,844],[844,390],[1280,800],[390,844,true]]) test('whole story at '+w+'x'+h+(still?', reduced motion':''),async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const doc = globalThis.document
  if (still) globalThis.document = { body:{ classList:{ contains:key=>key==='still' } } }
  try {
    const s = recommended()
    // Each job pays 25 and his Streetwise as it stands by then.
    let xp = s.xp.Streetwise, bonus = 0
    for (const a of story.actions) for (const g of awards[a.id] || []) {
      if (g.choice) continue
      if (g.key.startsWith('fee-')) bonus += level(xp)
      xp += g.xp?.Streetwise || 0
    }
    const report = await check(story,s)
    assert.ok(report.left && report.reloaded && report.lost && report.retried)
    assert.equal(report.earned,(275+bonus)*16)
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
