import test from 'node:test'
import assert from 'node:assert/strict'
import { behind,simulate } from '../stories/breakfast/bouts.js'
import { recommended } from './fixtures/stories/parts/bout.js'

const seeds = Array.from({ length:12 },(_,i)=>i+1)
const span = { poles:[42,60],brothers:[70,92] }
for (const [id,[low,high]] of Object.entries(span)) test(id+': timing, idle hands, plain dodging',()=>{
  const s = recommended(), runs = seeds.map(n=>simulate(id,s,n))
  const mean = runs.reduce((n,r)=>n+r.seconds,0)/runs.length
  console.log(id,Math.round(mean),'s, from',Math.round(Math.min(...runs.map(r=>r.seconds))),'to',Math.round(Math.max(...runs.map(r=>r.seconds))))
  assert.ok(runs.every(r=>r.status==='won'))
  assert.ok(mean>low && mean<high,'mean '+mean)
  for (const n of seeds) assert.notEqual(simulate(id,s,n,{ idle:true }).status,'won')
  assert.ok(seeds.every(n=>simulate(id,s,n,{ plain:true }).status==='won'))
})
test('the litter between them stops the grab, and stays between the brothers',()=>{
  const s = recommended(), runs = seeds.map(n=>simulate('brothers',s,n))
  assert.ok(runs.every(r=>r.seen.litter>0))
  assert.ok(runs.every(r=>r.apart<.01),'the poles stretched')
  const sum = o=>seeds.reduce((n,k)=>n+(simulate('brothers',s,k,o).seen.litter || 0),0)
  assert.ok(sum({})>sum({ plain:true })*1.5)
  assert.ok(behind({ x:0,z:2 },{ x:0,z:0 },{ x:.1,z:1.1 }))
  assert.ok(!behind({ x:0,z:1 },{ x:0,z:0 },{ x:.1,z:1.1 }) && !behind({ x:0,z:2 },{ x:0,z:0 },{ x:1.2,z:1 }))
})
