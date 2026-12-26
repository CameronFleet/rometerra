import test from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from '../stories/parts/fight.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { seizure } from '../stories/widow/trunk.js'

test('the seizure man, careful and idle',()=>{
  const times = []
  for (let seed=1;seed<=12;seed++) {
    const s = recommended(), a = simulate(seizure,s,seed)
    assert.equal(a.status,'won')
    assert.equal(a.phase,2)
    times.push(a.seconds)
    assert.equal(simulate(seizure,s,seed,true).status,'lost','idle '+seed)
  }
  console.log('fight',times.map(t=>t.toFixed(1)).join(' '))
  assert.ok(times.every(t=>t>=48 && t<=75))
})
