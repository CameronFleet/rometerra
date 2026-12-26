import test from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from '../stories/horse/bouts.js'
import { recommended } from './fixtures/stories/parts/bout.js'

const seeds = Array.from({ length:12 },(_,i)=>i+1)
const span = { spar:[45,60],scout:[50,65],bassus:[75,95] }
for (const [id,[low,high]] of Object.entries(span)) test(id+': timing, idle hands, bruises',()=>{
  const s = recommended(), runs = seeds.map(n=>simulate(id,s,n,{ bruises:4 }))
  const mean = runs.reduce((n,r)=>n+r.seconds,0)/runs.length
  console.log(id,Math.round(mean),'s, from',Math.round(Math.min(...runs.map(r=>r.seconds))),'to',Math.round(Math.max(...runs.map(r=>r.seconds))))
  assert.ok(runs.every(r=>r.status==='won'))
  assert.ok(mean>low && mean<high,'mean '+mean)
  for (const n of seeds) assert.notEqual(simulate(id,s,n,{ idle:true }).status,'won')
  // Somebody who only dodges, and never uses the wall or the screen, still wins.
  assert.ok(seeds.every(n=>simulate(id,s,n,{ plain:true }).status==='won'))
})
test('the wall and the screen take stones, and using them is quicker',()=>{
  const s = recommended(), sum = o=>seeds.reduce((n,k)=>n+simulate('bassus',s,k,o).seconds,0)
  assert.ok(seeds.every(n=>simulate('scout',s,n).seen.wall>0))
  assert.ok(seeds.every(n=>simulate('bassus',s,n).seen.screen>0))
  assert.ok(sum({})<sum({ plain:true })*.9)
})
