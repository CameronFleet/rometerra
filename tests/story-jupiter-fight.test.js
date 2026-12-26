import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from '../stories/parts/fight.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { hook } from '../stories/jupiter/stall.js'

test('the hooked staff, careful and idle',()=>{
  const times = []
  for (let seed=1;seed<=12;seed++) {
    const s = recommended(), a = simulate(hook,s,seed)
    assert.equal(a.status,'won')
    times.push(a.seconds)
    assert.equal(simulate(hook,s,seed,true).status,'lost','idle '+seed)
  }
  console.log('fight',times.map(t=>t.toFixed(1)).join(' '))
  assert.ok(times.every(t=>t>=45 && t<=75))
})
