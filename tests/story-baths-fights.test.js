import test from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from '../stories/parts/fight.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { collector,plug } from '../stories/baths/fights.js'
import { MEAL } from '../src/activities/bathe.js'

for (const [spec,low,high] of [[collector,45,65],[plug,70,90]]) test(spec.opponents[0].name+' active and idle',()=>{
  const s = recommended()
  if (spec===plug) s.meal = MEAL
  const times = []
  for (let seed=1;seed<=10;seed++) {
    const a = simulate(spec,s,seed)
    assert.equal(a.status,'won')
    assert.equal(a.phase,spec.phases.length)
    assert.ok(a.opens>0)
    assert.ok(a.seconds>=low && a.seconds<=high)
    times.push(a.seconds)
    assert.equal(simulate(spec,s,seed,true).status,'lost')
  }
  console.log(spec.opponents[0].name,times)
})
