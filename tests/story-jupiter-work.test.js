import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { stream,mill,pour,pan,heat,shake,golden } from '../stories/jupiter/work.js'

test('the sack fills for anybody who follows the chute, and slowly for a lazy one',()=>{
  const go = react=>{ const m = mill(); let due = 0, want = 0; while (m.fill<1 && m.t<200) { const s = stream(m.t); if (s.to!==want) { want = s.to; due = m.t+react } if (m.t>=due) m.dest = want; pour(m,.05) } return m.t }
  const quick = go(.35), slow = go(1.6), idle = go(1e9)
  console.log('sack',quick.toFixed(1),slow.toFixed(1),idle.toFixed(1))
  assert.ok(quick>8 && quick<14 && slow<30 && idle<200)
})
test('spelt goes golden with shaking, smokes if forgotten, and starts afresh',()=>{
  const p = pan()
  let t = 0
  while (!golden(p)) { if (p.scorch>.6) shake(p); assert.equal(heat(p,.05),undefined); t += .05 }
  console.log('pan',t.toFixed(1),p.shakes)
  assert.ok(t<13 && shake(p)==='done')
  const q = pan()
  let smoke = 0
  for (let i=0;i<2000;i++) if (heat(q,.05)) smoke++
  assert.ok(smoke>0 && q.colour<1.45)
})
